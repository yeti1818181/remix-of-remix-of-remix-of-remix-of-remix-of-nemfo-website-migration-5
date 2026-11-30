import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Download, History, LoaderCircle, RotateCcw, ShieldCheck, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { downloadWorksheetBackup, listWorksheetBackups, restoreWorksheetBackup, readBundledWorksheetRecovery } from '@/lib/team-worksheet-backup.functions';
import { parseWorksheetBackup, WORKSHEET_BACKUP_LIMIT, type WorksheetBackup } from '@/lib/team-worksheet-backup';

export default function TeamWorksheetBackups({ saving }: { saving: boolean }) {
  const list = useServerFn(listWorksheetBackups);
  const download = useServerFn(downloadWorksheetBackup);
  const restore = useServerFn(restoreWorksheetBackup);
  const bundledRecovery = useServerFn(readBundledWorksheetRecovery);
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<WorksheetBackup | null>(null);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const query = useQuery({ queryKey: ['team', 'worksheet-backups'], queryFn: () => list(), refetchInterval: 30000 });
  function notify(text: string, error = false) { setMessage(text); setFailed(error); }
  async function getBackup(id?: string) {
    setBusy(true);
    try {
      const file = await download({ data: id ? { id } : {} });
      const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url; link.download = `nempo-team-${new Date(file.createdAt).toISOString().replaceAll(':', '-')}.json`;
      link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify('Cadangan diunduh. Simpan berkas ini sebelum remix.');
      await query.refetch();
    } catch (error) { notify(error instanceof Error ? error.message : 'Unduhan gagal.', true); }
    finally { setBusy(false); }
  }
  async function previewHistory(id: string) {
    setBusy(true);
    try { setPending(await download({ data: { id } })); }
    catch (error) { notify(error instanceof Error ? error.message : 'Cadangan belum dapat dibaca.', true); }
    finally { setBusy(false); }
  }
  async function previewBundledRecovery() {
    setBusy(true);
    try { setPending(await bundledRecovery()); }
    catch (error) { notify(error instanceof Error ? error.message : 'Salinan belum dapat dibaca.', true); }
    finally { setBusy(false); }
  }
  async function chooseFile(file: File | undefined) {
    if (!file) return;
    try {
      if (file.size > WORKSHEET_BACKUP_LIMIT) throw new Error('Berkas maksimal 5 MB.');
      setPending(parseWorksheetBackup(await file.text())); setMessage('');
    } catch (error) { notify(error instanceof Error ? error.message : 'Berkas tidak valid.', true); }
    if (input.current) input.current.value = '';
  }
  async function confirmRestore() {
    if (!pending) return;
    setBusy(true);
    try {
      const result = await restore({ data: { file: JSON.stringify(pending) } });
      setPending(null);
      await qc.invalidateQueries({ queryKey: ['team'] });
      notify(`${result.prices} harga dasar dan ${result.packages} paket berhasil dipulihkan.`);
    } catch (error) { notify(error instanceof Error ? error.message : 'Pemulihan gagal.', true); }
    finally { setBusy(false); }
  }
  if (query.isLoading) return <p className="mt-4 text-sm text-muted-foreground">Memeriksa cadangan…</p>;
  if (query.isError) return <div role="alert" className="mt-4 text-sm text-destructive">Cadangan belum dapat diperiksa. <Button variant="ghost" size="sm" onClick={() => query.refetch()}>Coba lagi</Button></div>;
  if (!query.data?.manager) return null;
  const latest = query.data.backups[0];
  const stamp = (value: string) => new Date(value).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
  return <section aria-label="Cadangan lembar kerja" className="mt-4 border-y border-border py-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" /><div><h3 className="font-semibold">Cadangan lembar kerja</h3><p className="mt-1 text-xs text-muted-foreground">{latest ? `Terakhir: ${stamp(latest.created_at)}` : 'Belum ada cadangan'}</p></div></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={busy || saving} onClick={() => getBackup()}><Download />Unduh cadangan</Button>
        <Button variant="outline" size="sm" disabled={busy || saving} onClick={() => input.current?.click()}><Upload />Pulihkan berkas</Button>
        <Button variant="outline" size="sm" disabled={busy || saving} onClick={previewBundledRecovery}><RotateCcw />Salinan tersimpan di proyek</Button>
        <Button variant="ghost" size="icon" aria-label="Riwayat cadangan" title="Riwayat cadangan" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}><History /></Button>
      </div>
    </div>
    <input ref={input} type="file" accept=".json,application/json" className="hidden" aria-label="Berkas cadangan lembar kerja" onChange={event => chooseFile(event.target.files?.[0])} />
    <p className="mt-3 text-xs leading-5 text-muted-foreground">50 cadangan terbaru · Harga dasar, paket tersimpan, dan pengali. Unduh sebelum remix; cadangan di proyek lama tidak ikut tersalin. Berkas berisi harga internal dan data klien, tanpa akun, password, atau file unggahan.</p>
    {message && <p role={failed ? 'alert' : 'status'} className={`mt-3 text-sm ${failed ? 'text-destructive' : 'text-primary'}`}>{message}</p>}
    {pending && <div role="region" aria-label="Konfirmasi pemulihan" className="mt-4 border-l-2 border-primary pl-4">
      <h4 className="font-semibold">Pulihkan cadangan {stamp(pending.createdAt)}?</h4>
      <p className="mt-2 text-sm">{pending.prices.length} harga dasar · {pending.packages.length} paket klien</p>
      <p className="mt-2 text-sm text-muted-foreground">Item dengan ID yang sama akan diganti, item baru tetap ada. Pengali kembali ke cadangan. Kondisi sekarang dicadangkan terlebih dahulu.</p>
      <div className="mt-3 flex flex-wrap gap-2"><Button disabled={busy || saving} onClick={confirmRestore}>{busy ? <LoaderCircle className="animate-spin" /> : <RotateCcw />}Pulihkan sekarang</Button><Button variant="ghost" disabled={busy} onClick={() => setPending(null)}><X />Batal</Button></div>
    </div>}
    {expanded && <ul className="mt-4 max-h-80 overflow-y-auto divide-y divide-border">
      {query.data.backups.map(value => <li key={value.id} className="flex items-center justify-between gap-2 py-3"><div className="min-w-0"><p className="text-sm font-medium">{stamp(value.created_at)}</p><p className="text-xs text-muted-foreground">{value.reason === 'MANUAL' ? 'Cadangan unduhan' : value.reason.includes('RESTORE') ? 'Pemulihan' : value.reason === 'INITIAL' ? 'Cadangan awal' : value.reason.startsWith('BEFORE') ? 'Sebelum perubahan' : 'Sesudah perubahan'}</p></div><div className="flex shrink-0"><Button size="icon" variant="ghost" title="Unduh cadangan ini" aria-label="Unduh cadangan ini" disabled={busy || saving} onClick={() => getBackup(value.id)}><Download /></Button><Button size="icon" variant="ghost" title="Pulihkan cadangan ini" aria-label="Pulihkan cadangan ini" disabled={busy || saving} onClick={() => previewHistory(value.id)}><RotateCcw /></Button></div></li>)}
    </ul>}
  </section>;
}