import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/lib/wouter';
import { siteMenus } from '@/apps/cms/lib/site-menus';
import { supabase } from '@/integrations/supabase/client';
import { PAGE_CONTENT_KEYS, loadPageModule, pageContentLabel } from '@/lib/page-content-registry';
import { applyOverride, extractEditable, type Editable } from '@/lib/page-content';

const IMG = /(\.(png|jpe?g|webp|gif|svg|mp4|webm)(\?.*)?$)|^data:|\/assets\//i;
const humanKey = (k: string) => k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ');

function Field({ name, value, onChange, depth }: { name: string; value: Editable; onChange: (v: Editable) => void; depth: number }) {
  if (typeof value === 'string') {
    if (IMG.test(value) || value.startsWith('/') && !value.includes(' ')) return null;
    const long = value.length > 70;
    return <label className="block"><span className="mb-1 block text-[11px] font-semibold capitalize text-[#806a54]">{humanKey(name)}</span>
      {long ? <textarea value={value} onChange={e=>onChange(e.target.value)} rows={3} className="w-full rounded-lg border border-[#e3d8c9] bg-white px-3 py-2 text-sm"/>
        : <input value={value} onChange={e=>onChange(e.target.value)} className="w-full rounded-lg border border-[#e3d8c9] bg-white px-3 py-2 text-sm"/>}</label>;
  }
  if (typeof value === 'number') return <label className="block"><span className="mb-1 block text-[11px] font-semibold capitalize text-[#806a54]">{humanKey(name)}</span>
    <input type="number" value={value} onChange={e=>onChange(Number(e.target.value))} className="w-full rounded-lg border border-[#e3d8c9] bg-white px-3 py-2 text-sm"/></label>;
  if (typeof value === 'boolean') return <label className="flex items-center gap-2 text-sm text-[#5b4a3a]"><input type="checkbox" checked={value} onChange={e=>onChange(e.target.checked)}/>{humanKey(name)}</label>;
  const entries = Array.isArray(value) ? value.map((v,i)=>[String(i),v] as const) : Object.entries(value);
  const title = Array.isArray(value) ? `${humanKey(name)} (${value.length})` : humanKey(name);
  const set = (k: string, v: Editable) => onChange(Array.isArray(value) ? value.map((x,i)=>String(i)===k?v:x) : { ...value, [k]: v });
  return <details open={depth < 1} className="rounded-xl border border-[#ebe2d5] bg-[#fffdf9] p-3">
    <summary className="cursor-pointer text-sm font-bold capitalize text-[#4a3a2c]">{Array.isArray(value)||depth===0?title:`${title}`}</summary>
    <div className="mt-3 space-y-3">{entries.map(([k,v])=><Field key={k} name={Array.isArray(value)?`Item ${Number(k)+1}`:k} value={v} depth={depth+1} onChange={nv=>set(k,nv)}/>)}</div>
  </details>;
}

export default function PageContentPage({ params }: { params?: { id?: string } }) {
  const menu = siteMenus.find(m => m.id === params?.id);
  const keys = menu ? menu.keys.filter(k => PAGE_CONTENT_KEYS.includes(k)) : PAGE_CONTENT_KEYS;
  const [key, setKey] = useState(keys[0] ?? '');
  useEffect(() => { setKey(keys[0] ?? ''); }, [params?.id]);
  const [draft, setDraft] = useState<Record<string, Editable> | null>(null);
  const [status, setStatus] = useState('');
  useEffect(() => {
    let alive = true; setDraft(null); setStatus('');
    if (!key) { setDraft({}); return; }
    (async () => {
      const mod = await loadPageModule(key);
      const base: Record<string, Editable> = {};
      for (const [k, v] of Object.entries(mod ?? {})) { const e = extractEditable(v); if (e !== null && typeof e === 'object') base[k] = e; }
      const { data } = await supabase.from('page_content').select('data').eq('key', key).maybeSingle();
      if (data?.data) applyOverride(base, data.data);
      if (alive) setDraft(base);
    })();
    return () => { alive = false; };
  }, [key]);
  const label = useMemo(() => pageContentLabel(key), [key]);
  async function save() {
    if (!draft) return;
    setStatus('Menyimpan…');
    const { error } = await supabase.from('page_content').upsert({ key, data: draft, updated_at: new Date().toISOString() });
    setStatus(error ? 'Gagal menyimpan. Coba lagi.' : 'Tersimpan. Situs memakai isi baru saat dibuka ulang.');
  }
  async function reset() {
    if (!confirm(`Kembalikan isi ${label} ke bawaan?`)) return;
    await supabase.from('page_content').delete().eq('key', key);
    setKey(''); setTimeout(()=>setKey(key));
  }
  return <div className="space-y-5">
    <div><h1 className="text-2xl font-bold text-[#403125]">{menu ? `Menu ${menu.label}` : 'Isi Halaman Situs'}</h1>
      <p className="mt-1 text-sm text-[#897c6d]">{menu ? <>Isi menu <a href={menu.site} target="_blank" rel="noreferrer" className="underline">{menu.site}</a> di situs. Ubah teks, harga, dan pilihan, lalu simpan. Gambar tetap dari situs.</> : 'Semua teks, harga, dan pilihan di halaman layanan situs. Pilih halaman, ubah, lalu simpan. Gambar tetap dari situs.'}</p>
      {menu?.admin && <div className="mt-3 flex flex-wrap gap-2">{menu.admin.map(([l,h])=><Link key={h} href={h} className="rounded-full border border-[#d9bd91] bg-[#fbf3e6] px-3 py-1 text-xs font-semibold text-[#6b4a2c]">Kelola {l} →</Link>)}</div>}</div>
    {keys.length>0 && <div className="flex flex-wrap items-center gap-2">
      <select aria-label="Halaman" value={key} onChange={e=>setKey(e.target.value)} className="rounded-lg border border-[#e3d8c9] bg-white px-3 py-2 text-sm">
        {keys.map(k=><option key={k} value={k}>{pageContentLabel(k)}</option>)}
      </select>
      <button onClick={save} disabled={!draft} className="rounded-lg bg-[#5b4632] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Simpan</button>
      <button onClick={reset} className="rounded-lg border border-[#e3d8c9] px-4 py-2 text-sm text-[#6b5643]">Kembalikan bawaan</button>
      {status && <span className="text-sm text-[#6f8f6c]">{status}</span>}
    </div>}
    {!draft ? <p className="text-sm text-[#897c6d]">Memuat…</p> : Object.keys(draft).length===0 ? <p className="text-sm text-[#897c6d]">{menu?.admin ? 'Isi menu ini dikelola lewat tombol di atas.' : 'Halaman ini tidak punya teks yang bisa diubah.'}</p> :
      <div className="space-y-3">{Object.entries(draft).map(([k,v])=><Field key={key+k} name={k} value={v} depth={0} onChange={nv=>setDraft(d=>({...d!, [k]: nv}))}/>)}</div>}
  </div>;
}
