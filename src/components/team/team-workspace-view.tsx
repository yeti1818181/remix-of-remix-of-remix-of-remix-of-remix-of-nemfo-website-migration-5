import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, LoaderCircle, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { kpiProgress, payrollNet, teamCurrency, teamDate, TEAM_STATUS_LABELS, validateTeamFile } from '@/lib/team-workspace';
import TeamBasePrices from './team-base-prices';

type Row = Record<string, any>;
type Field = { key: string; label: string; type?: 'text' | 'textarea' | 'date' | 'datetime' | 'month' | 'number' | 'person' | 'file'; options?: string[]; required?: boolean };
type Section = { id: string; label: string; table: string; order: string; fields: Field[]; show: (row: Row, name: (id?: string) => string) => { title: string; sub?: string; meta?: string } ; statusKey?: string; statusOptions?: string[] };

const label = (v?: string) => (v && TEAM_STATUS_LABELS[v]) || v || '—';
const SECTIONS: Section[] = [
  { id: 'people', label: 'Anggota', table: 'team_people', order: 'name', fields: [
    { key: 'name', label: 'Nama', required: true }, { key: 'position', label: 'Jabatan' }, { key: 'joined_on', label: 'Masuk sejak', type: 'date', required: true }, { key: 'status', label: 'Status', options: ['active', 'inactive'] }],
    show: r => ({ title: r.name, sub: r.position || 'Tanpa jabatan', meta: `Masuk ${teamDate(r.joined_on)} · ${label(r.status)}` }) },
  { id: 'tasks', label: 'Tugas', table: 'team_tasks', order: 'created_at', statusKey: 'status', statusOptions: ['todo', 'doing', 'done'], fields: [
    { key: 'title', label: 'Judul tugas', required: true }, { key: 'description', label: 'Keterangan', type: 'textarea' }, { key: 'person_id', label: 'Penanggung jawab', type: 'person' }, { key: 'due_on', label: 'Tenggat', type: 'date' }, { key: 'priority', label: 'Prioritas', options: ['normal', 'high', 'low'] }],
    show: (r, n) => ({ title: r.title, sub: r.description, meta: `${n(r.person_id)} · Tenggat ${teamDate(r.due_on)} · Prioritas ${label(r.priority)}` }) },
  { id: 'kpis', label: 'KPI', table: 'team_kpis', order: 'created_at', fields: [
    { key: 'title', label: 'Indikator', required: true }, { key: 'person_id', label: 'Anggota', type: 'person' }, { key: 'period', label: 'Periode', type: 'month', required: true }, { key: 'target', label: 'Target', type: 'number', required: true }, { key: 'actual', label: 'Capaian', type: 'number' }, { key: 'unit', label: 'Satuan (mis. post, tiket)' }],
    show: (r, n) => ({ title: `${r.title} — ${kpiProgress(Number(r.actual), Number(r.target))}%`, sub: `${r.actual} dari ${r.target} ${r.unit}`, meta: `${n(r.person_id)} · ${r.period}` }) },
  { id: 'docs', label: 'Dokumen', table: 'team_documents', order: 'created_at', fields: [
    { key: 'title', label: 'Judul', required: true }, { key: 'category', label: 'Kategori (mis. Proposal, Kontrak)' }, { key: 'file', label: 'File (PDF, gambar, Word, Excel, PPT · maks 10 MB)', type: 'file', required: true }],
    show: r => ({ title: r.title, sub: r.file_name, meta: `${r.category || 'Umum'} · ${teamDate(r.created_at)}` }) },
  { id: 'chat', label: 'Diskusi', table: 'team_messages', order: 'created_at', fields: [
    { key: 'author', label: 'Nama kamu', required: true }, { key: 'body', label: 'Pesan', type: 'textarea', required: true }],
    show: r => ({ title: r.author, sub: r.body, meta: teamDate(r.created_at, true) }) },
  { id: 'events', label: 'Acara', table: 'team_events', order: 'starts_at', fields: [
    { key: 'title', label: 'Nama acara', required: true }, { key: 'location', label: 'Lokasi' }, { key: 'starts_at', label: 'Mulai', type: 'datetime', required: true }, { key: 'ends_at', label: 'Selesai', type: 'datetime' }, { key: 'person_id', label: 'PIC', type: 'person' }, { key: 'notes', label: 'Catatan', type: 'textarea' }],
    show: (r, n) => ({ title: r.title, sub: r.notes, meta: `${teamDate(r.starts_at, true)} · ${r.location || 'Lokasi belum ada'} · PIC ${n(r.person_id)}` }) },
  { id: 'payroll', label: 'Penggajian', table: 'team_payroll', order: 'period', statusKey: 'status', statusOptions: ['pending', 'paid'], fields: [
    { key: 'person_id', label: 'Anggota', type: 'person', required: true }, { key: 'period', label: 'Periode', type: 'month', required: true }, { key: 'base_amount', label: 'Gaji pokok', type: 'number', required: true }, { key: 'allowance', label: 'Tunjangan', type: 'number' }, { key: 'deduction', label: 'Potongan', type: 'number' }, { key: 'paid_on', label: 'Tanggal bayar', type: 'date' }, { key: 'notes', label: 'Catatan', type: 'textarea' }],
    show: (r, n) => ({ title: `${n(r.person_id)} — ${teamCurrency(Number(r.base_amount) + Number(r.allowance) - Number(r.deduction))}`, sub: `Pokok ${teamCurrency(Number(r.base_amount))} + tunjangan ${teamCurrency(Number(r.allowance))} − potongan ${teamCurrency(Number(r.deduction))}`, meta: `${r.period} · Dibayar ${teamDate(r.paid_on)}` }) },
  { id: 'private', label: 'Data diri', table: 'team_private_details', order: 'created_at', fields: [
    { key: 'id', label: 'Anggota', type: 'person', required: true }, { key: 'phone', label: 'No. HP' }, { key: 'email', label: 'Email' }, { key: 'address', label: 'Alamat', type: 'textarea' }, { key: 'birth_date', label: 'Tanggal lahir', type: 'date' }, { key: 'notes', label: 'Catatan', type: 'textarea' }],
    show: (r, n) => ({ title: n(r.id), sub: [r.phone, r.email].filter(Boolean).join(' · ') || 'Kontak belum diisi', meta: `${r.address || 'Alamat belum diisi'} · Lahir ${teamDate(r.birth_date)}` }) },
  { id: 'certs', label: 'Sertifikat', table: 'team_certificates', order: 'issued_on', fields: [
    { key: 'person_id', label: 'Anggota', type: 'person', required: true }, { key: 'title', label: 'Nama sertifikat', required: true }, { key: 'issuer', label: 'Penerbit' }, { key: 'issued_on', label: 'Tanggal terbit', type: 'date', required: true }, { key: 'file', label: 'File sertifikat (maks 10 MB)', type: 'file', required: true }],
    show: (r, n) => ({ title: r.title, sub: `${n(r.person_id)} · ${r.issuer || 'Penerbit belum diisi'}`, meta: `Terbit ${teamDate(r.issued_on)}` }) },
];

function useRows(table: string, order: string) {
  return useQuery({ queryKey: ['team', table], queryFn: async () => {
    const { data, error } = await (supabase.from(table as any) as any).select('*').order(order, { ascending: table === 'team_people' });
    if (error) throw error; return (data ?? []) as Row[];
  } });
}

export default function TeamWorkspaceView() {
  const [active, setActive] = useState('tasks');
  const section = SECTIONS.find(s => s.id === active);
  const people = useRows('team_people', 'name');
  const name = (id?: string) => people.data?.find(p => p.id === id)?.name ?? (id ? 'Anggota' : 'Semua tim');
  return <div className="mt-2">
    <nav className="-mx-1 flex gap-1 overflow-x-auto pb-2" aria-label="Bagian ruang kerja">
      {SECTIONS.map(s => <Button key={s.id} size="sm" variant={s.id === active ? 'default' : 'ghost'} onClick={() => setActive(s.id)} className="shrink-0">{s.label}</Button>)}
      <Button size="sm" variant={active === 'base-prices' ? 'default' : 'ghost'} onClick={() => setActive('base-prices')} className="shrink-0">Penyusunan Paket</Button>
    </nav>
    {active === 'base-prices' ? <TeamBasePrices /> : section ? <SectionView key={section.id} section={section} people={people.data ?? []} name={name} /> : null}
  </div>;
}

function SectionView({ section, people, name }: { section: Section; people: Row[]; name: (id?: string) => string }) {
  const qc = useQueryClient();
  const rows = useRows(section.table, section.order);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ['team', section.table] });

  async function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const row: Row = {};
    setBusy(true);
    try {
      for (const f of section.fields) {
        const v = form.get(f.key);
        if (f.type === 'file') {
          const file = v as File;
          validateTeamFile(file);
          const { data: { user } } = await supabase.auth.getUser();
          const path = `${user!.id}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]+/g, '_')}`;
          const { error } = await supabase.storage.from('team-documents').upload(path, file, { contentType: file.type });
          if (error) throw new Error('File gagal diunggah.');
          row.file_path = path; row.file_name = file.name;
        } else {
          const s = String(v ?? '').trim();
          if (f.type === 'number') row[f.key] = Number(s || 0);
          else if (['date', 'datetime', 'person'].includes(f.type ?? '')) row[f.key] = s ? (f.type === 'datetime' ? new Date(s).toISOString() : s) : null;
          else row[f.key] = s;
        }
      }
      if (section.table === 'team_payroll') payrollNet(row.base_amount, row.allowance, row.deduction);
      const { error } = await (supabase.from(section.table as any) as any).insert(row);
      if (error) throw new Error(error.code === '23505' ? 'Data untuk anggota ini sudah ada.' : 'Data belum bisa disimpan. Periksa isiannya.');
      toast.success('Tersimpan'); setOpen(false); await refresh();
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Gagal menyimpan.'); } finally { setBusy(false); }
  }
  async function remove(r: Row) {
    if (!confirm('Hapus data ini?')) return;
    const { error } = await (supabase.from(section.table as any) as any).delete().eq('id', r.id);
    if (error) return toast.error('Belum bisa dihapus (mungkin masih dipakai di bagian lain).');
    if (r.file_path) await supabase.storage.from('team-documents').remove([r.file_path]);
    await refresh();
  }
  async function setStatus(r: Row, status: string) {
    const { error } = await (supabase.from(section.table as any) as any).update({ [section.statusKey!]: status }).eq('id', r.id);
    if (error) toast.error('Status belum bisa diubah.'); else await refresh();
  }
  async function download(r: Row) {
    const { data } = await supabase.storage.from('team-documents').createSignedUrl(r.file_path, 120);
    if (data?.signedUrl) window.open(data.signedUrl, '_blank', 'noopener'); else toast.error('File tidak bisa dibuka.');
  }

  const needsPeople = section.fields.some(f => f.type === 'person' && f.required) && !people.length;
  return <section className="mt-4">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-xl font-semibold">{section.label}</h2>
      <Button size="sm" variant={open ? 'outline' : 'default'} onClick={() => setOpen(o => !o)} disabled={needsPeople}><Plus />{open ? 'Tutup' : 'Tambah'}</Button>
    </div>
    {needsPeople && <p className="mt-2 text-sm text-muted-foreground">Tambahkan anggota dulu di bagian Anggota.</p>}
    {open && <form onSubmit={add} className="mt-4 space-y-3 rounded-lg border border-border p-4">
      {section.fields.map(f => <label key={f.key} className="block"><span className="mb-1 block text-sm font-semibold">{f.label}{f.required && ' *'}</span>
        {f.type === 'textarea' ? <textarea name={f.key} required={f.required} rows={3} className="team-input h-auto py-3" />
        : f.type === 'person' ? <select name={f.key} required={f.required} className="team-input"><option value="">{f.required ? 'Pilih anggota' : 'Semua tim'}</option>{people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        : f.options ? <select name={f.key} className="team-input">{f.options.map(o => <option key={o} value={o}>{label(o)}</option>)}</select>
        : f.type === 'file' ? <input name={f.key} type="file" required className="team-input pt-3" accept=".pdf,.jpg,.jpeg,.png,.webp,.docx,.xlsx,.pptx" />
        : <input name={f.key} required={f.required} type={f.type === 'datetime' ? 'datetime-local' : f.type ?? 'text'} min={f.type === 'number' ? 0 : undefined} step={f.type === 'number' ? 'any' : undefined} className="team-input" />}
      </label>)}
      <Button type="submit" disabled={busy} className="w-full">{busy && <LoaderCircle className="animate-spin" />}Simpan</Button>
    </form>}
    <ul className="mt-4 divide-y divide-border border-y border-border">
      {rows.isLoading && <li className="py-6"><LoaderCircle className="animate-spin text-muted-foreground" /></li>}
      {rows.data?.length === 0 && <li className="py-6 text-sm text-muted-foreground">Belum ada data. Tekan Tambah untuk mengisi.</li>}
      {rows.data?.map(r => { const v = section.show(r, name); return <li key={r.id} className="flex items-start gap-3 py-4">
        <div className="min-w-0 flex-1"><p className="font-semibold">{v.title}</p>{v.sub && <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{v.sub}</p>}{v.meta && <p className="mt-1 text-xs text-muted-foreground">{v.meta}</p>}
          {section.statusKey && <select aria-label="Status" value={r[section.statusKey]} onChange={e => setStatus(r, e.target.value)} className="mt-2 rounded-md border border-input bg-background px-2 py-1 text-xs">{section.statusOptions!.map(o => <option key={o} value={o}>{label(o)}</option>)}</select>}
        </div>
        {r.file_path && <Button size="icon" variant="ghost" aria-label="Buka file" onClick={() => download(r)}><Download /></Button>}
        <Button size="icon" variant="ghost" aria-label="Hapus" onClick={() => remove(r)} className="text-muted-foreground"><Trash2 /></Button>
      </li>; })}
    </ul>
  </section>;
}
