import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Copy, ExternalLink, LoaderCircle, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { packageFacilities, packageInputSchema, packageSellingTotal, type PackageSourceRow } from '@/lib/client-package';
import { saveClientPackage } from '@/lib/client-package.functions';
import { teamCurrency, type BusCount, type CrewCount, type McCount } from '@/lib/team-workspace';

export type HotelOptionSource = { label: string; dates: string; rows: PackageSourceRow[] };
export default function TeamPackageEditor({ rows, pax, crew, mc, markup, bus, hotelOptions = [] }: { rows: PackageSourceRow[]; pax: number; crew: CrewCount; mc: McCount; markup: number; bus: BusCount; hotelOptions?: HotelOptionSource[] }) {
  const [asOptions, setAsOptions] = useState(true);
  const usableOptions = hotelOptions.filter(o => o.rows.length > 0);
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [code, setCode] = useState('');
  const [facilitiesText, setFacilitiesText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [failed, setFailed] = useState(false);
  function notify(message: string, error = false) { setFeedback(message); setFailed(error); }
  const save = useServerFn(saveClientPackage);
  const qc = useQueryClient();
  const packages = useQuery({ queryKey: ['team', 'team_client_packages'], queryFn: async () => {
    const { data, error } = await supabase.from('team_client_packages').select('id, name, client, pax, total, active').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  } });
  const generated = packageFacilities(rows, pax, crew, mc, bus).join('\n');
  let total: number | null = null;
  let warning = '';
  try { total = packageSellingTotal(rows, pax, crew, mc, markup, bus); } catch (error) { warning = error instanceof Error ? error.message : 'Periksa layanan terpilih.'; }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const input = packageInputSchema.safeParse({ name, client, code, pax, crew, mc, bus, markup, selectedIds: rows.map(row => row.id), facilities: (facilitiesText ?? generated).split('\n').map(line => line.trim()).filter(Boolean), ...(asOptions && usableOptions.length ? { options: usableOptions.map(o => ({ label: o.label, dates: o.dates, selectedIds: o.rows.map(r => r.id), facilities: packageFacilities(o.rows, pax, crew, mc, bus) })) } : {}) });
    if (!input.success) return notify('Lengkapi nama paket, nama klien, fasilitas, dan kode akses minimal 8 karakter.', true);
    setBusy(true);
    setFeedback('');
    try { await save({ data: input.data }); setCode(''); notify('Paket tersimpan di halaman klien'); await qc.invalidateQueries({ queryKey: ['team', 'team_client_packages'] }); }
    catch (error) { notify(error instanceof Error ? error.message : 'Paket belum dapat disimpan.', true); }
    finally { setBusy(false); }
  }
  async function remove(id: string) {
    if (!confirm('Hapus paket klien ini?')) return;
    const { error } = await supabase.from('team_client_packages').delete().eq('id', id);
    if (error) return notify('Paket belum dapat dihapus.', true);
    await qc.invalidateQueries({ queryKey: ['team', 'team_client_packages'] });
  }
  return <section className="mt-8 border-t border-border pt-6">
    <h3 className="text-xl font-semibold">Paket untuk klien</h3>
    <form onSubmit={submit} className="mt-4 grid min-w-0 gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">Nama paket<input required maxLength={120} value={name} onChange={e => setName(e.target.value)} className="team-input" /></label>
        <label className="grid gap-1.5 text-sm font-semibold">Nama klien<input required maxLength={120} value={client} onChange={e => setClient(e.target.value)} className="team-input" /></label>
      </div>
      <label className="grid gap-1.5 text-sm font-semibold">Layanan & fasilitas termasuk<textarea rows={8} required value={facilitiesText ?? generated} onChange={e => setFacilitiesText(e.target.value)} className="min-w-0 rounded-md border border-input bg-background p-3 text-base font-normal leading-6" /></label>
      <div><Button type="button" variant="outline" size="sm" onClick={() => setFacilitiesText(null)}>Susun dari layanan terpilih</Button></div>
      {usableOptions.length > 0 && <div className="grid gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-4" checked={asOptions} onChange={e => setAsOptions(e.target.checked)} />Tampilkan ke klien sebagai {usableOptions.length} pilihan hotel</label>
        {asOptions && <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {usableOptions.map(o => { let t: number | null = null; try { t = packageSellingTotal(o.rows, pax, crew, mc, markup, bus); } catch { t = null; } return <div key={o.label} className="min-w-0 rounded-lg border border-border bg-card p-3 text-sm">
            <p className="font-semibold">{o.label}</p><p className="text-muted-foreground">{o.dates}</p>
            <p className="mt-1 break-words font-semibold text-primary">{t === null ? 'Belum lengkap' : teamCurrency(t)}</p>
          </div>; })}
        </div>}
      </div>}
      <div className="grid items-end gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">Kode akses klien<input required minLength={8} maxLength={40} autoComplete="off" value={code} onChange={e => setCode(e.target.value)} className="team-input" /></label>
        <div className="min-w-0"><p className="text-sm text-muted-foreground">Total harga jual paket</p><p className="mt-1 break-words text-2xl font-semibold text-primary">{total === null ? 'Belum lengkap' : teamCurrency(total)}</p></div>
      </div>
      {warning && <p role="alert" className="text-sm text-destructive">{warning}</p>}
      {feedback && <p role={failed ? 'alert' : 'status'} className={`text-sm ${failed ? 'text-destructive' : 'text-primary'}`}>{feedback}</p>}
      <Button type="submit" disabled={busy || total === null} className="sm:justify-self-start">{busy ? <LoaderCircle className="animate-spin" /> : <Save />}Simpan paket ke halaman klien</Button>
    </form>
    <h4 className="mt-8 font-semibold">Paket tersimpan</h4>
    {packages.isError && <p role="alert" className="mt-3 text-sm text-destructive">Paket tersimpan belum dapat dimuat.</p>}
    {packages.isLoading && <LoaderCircle className="mt-3 size-5 animate-spin" />}
    <ul className="mt-3 divide-y divide-border">
      {packages.data?.map(value => <li key={value.id} className="grid min-w-0 gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0"><p className="break-words font-semibold">{value.name}</p><p className="mt-1 text-sm text-muted-foreground">{value.client} · {value.pax} peserta · {teamCurrency(Number(value.total))}</p></div>
        <div className="flex flex-wrap items-center gap-1">
          <Button type="button" variant="outline" size="sm" onClick={async () => { try { await navigator.clipboard.writeText(`${window.location.origin}/tour-travel/klien`); notify('Tautan disalin; kirim kode akses secara terpisah'); } catch { notify('Tautan belum bisa disalin.', true); } }}><Copy />Salin tautan</Button>
          <Button asChild variant="ghost" size="icon" title="Buka halaman klien"><a href="/tour-travel/klien" target="_blank" rel="noreferrer"><ExternalLink /></a></Button>
          <Button variant="ghost" size="icon" aria-label={`Hapus paket ${value.name}`} onClick={() => remove(value.id)}><Trash2 /></Button>
        </div>
      </li>)}
    </ul>
  </section>;
}