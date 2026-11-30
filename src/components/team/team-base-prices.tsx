import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, LoaderCircle, Pencil, Plus, Tag, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import TeamPackageEditor from './team-package-editor';
import TeamWorksheetBackups from './team-worksheet-backups';
import { worksheetSettingsSchema } from '@/lib/team-worksheet-backup';
import { applyMarkup, basePriceMultiplierLabel, basePriceRowSubtotal, busCount, crewCount, isDecorationItem, isEntertainmentItem, isMcItem, isPerBusPerDayUnit, mcPeople, packageParticipantCount, selectedBasePriceTotal, teamCurrency, TEAM_BUS_DEFAULT, TEAM_CREW_DEFAULT, TEAM_MC_FORMATIONS } from '@/lib/team-workspace';

type BasePriceRow = {
  id: string;
  sort_order: number;
  category: string;
  item: string;
  details: string;
  price: number | null;
  unit: string;
  notes: string;
};

function parseOptionalPrice(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n < 0) throw new Error('Nominal harga harus berupa angka 0 atau lebih.');
  return Math.round(n);
}

export default function TeamBasePrices() {
  const qc = useQueryClient();
  const [personalRoomsInput, setPersonalRoomsInput] = useState('6');
  const [sharingInput, setSharingInput] = useState('144');
  const [markupInput, setMarkupInput] = useState('20');
  const [tlPeopleInput, setTlPeopleInput] = useState(String(TEAM_CREW_DEFAULT.people));
  const [tlDaysInput, setTlDaysInput] = useState(String(TEAM_CREW_DEFAULT.days));
  const [busInput, setBusInput] = useState(String(TEAM_BUS_DEFAULT.buses));
  const [busDaysInput, setBusDaysInput] = useState(String(TEAM_BUS_DEFAULT.days));
  const [mcMenInput, setMcMenInput] = useState('1');
  const [mcWomenInput, setMcWomenInput] = useState('0');
  const [selectedIds, setSelectedIds] = useState<Set<string> | null>(null);
  const knownIds = useRef(new Set<string>());
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [hotelTab, setHotelTab] = useState<'sabda' | 'dariza' | 'cahaya'>('sabda');
  const [settingsReady, setSettingsReady] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsError, setSettingsError] = useState(false);
  const [retrySettings, setRetrySettings] = useState(0);
  const savedSettings = useRef('');
  const loadedSettings = useRef('');
  const settings = useQuery({
    queryKey: ['team', 'worksheet-settings'],
    queryFn: async () => {
      const { data, error } = await supabase.from('team_worksheet_settings').select('data, updated_at').eq('id', 'shared').maybeSingle();
      if (error) throw error;
      return data ?? { data: {}, updated_at: 'initial' };
    },
    refetchOnWindowFocus: false,
  });

  const query = useQuery({
    queryKey: ['team', 'team_base_prices'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('team_base_prices')
        .select('id, sort_order, category, item, details, price, unit, notes')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data ?? []) as BasePriceRow[];
    },
  });

  const rows = query.data ?? [];
  const hotelNames = { sabda: 'sabda alam', dariza: 'danau dariza', cahaya: 'cahaya villa' } as const;
  const otherHotels = Object.entries(hotelNames).filter(([key]) => key !== hotelTab).map(([, name]) => name);
  const tabRows = rows.filter((r) => !otherHotels.some((name) => `${r.category} ${r.details ?? ''}`.toLowerCase().includes(name)));
  const hotelProfits = (Object.keys(hotelNames) as Array<keyof typeof hotelNames>).map((key) => {
    const others = Object.entries(hotelNames).filter(([k]) => k !== key).map(([, n]) => n);
    const own = rows.filter((r) => !others.some((n) => `${r.category} ${r.details ?? ''}`.toLowerCase().includes(n)));
    const base = selectedBasePriceTotal(own, selectedIds ?? new Set<string>(), packageParticipantCount(Number(personalRoomsInput), Number(sharingInput)), crewCount({ people: Number(tlPeopleInput), days: Number(tlDaysInput) }), { men: Number(mcMenInput), women: Number(mcWomenInput) }, busCount({ buses: Number(busInput), days: Number(busDaysInput) }));
    const pct = Number(markupInput) >= 0 ? Math.min(200, Number(markupInput) || 0) : 0;
    const sell = applyMarkup(base, pct) ?? base;
    return { key, base, sell, profit: sell - base };
  });
  const entertainmentRows = rows.filter((r) => isEntertainmentItem(r.category, r.item));
  const decorationRows = rows.filter((r) => !isEntertainmentItem(r.category, r.item) && isDecorationItem(r.category, r.item));

  useEffect(() => {
    if (!query.data) return;
    const newRows = query.data.filter(row => !knownIds.current.has(row.id));
    const currentIds = new Set(query.data.map(row => row.id));
    knownIds.current = currentIds;
    setSelectedIds(previous => {
      const next = new Set([...(previous ?? [])].filter(id => currentIds.has(id)));
      const firstEntertainment = previous === null ? query.data?.find(row => isEntertainmentItem(row.category, row.item))?.id : undefined;
      const firstDecoration = previous === null ? query.data?.find(row => isDecorationItem(row.category, row.item))?.id : undefined;
      for (const row of newRows) {
        const entertainment = isEntertainmentItem(row.category, row.item);
        const decoration = !entertainment && isDecorationItem(row.category, row.item);
        if (entertainment) { if (row.id === firstEntertainment) next.add(row.id); }
        else if (decoration) { if (row.id === firstDecoration) next.add(row.id); }
        else next.add(row.id);
      }
      return next;
    });
  }, [query.data]);

  useEffect(() => {
    if (!settings.data || !query.data || loadedSettings.current === settings.data.updated_at) return;
    const result = worksheetSettingsSchema.safeParse(settings.data.data);
    if (!result.success) { setSettingsError(true); return; }
    const value = result.data;
    loadedSettings.current = settings.data.updated_at;
    if (value.personalRooms !== undefined) setPersonalRoomsInput(value.personalRooms);
    if (value.sharing !== undefined) setSharingInput(value.sharing);
    if (value.markup !== undefined) setMarkupInput(value.markup);
    if (value.tlPeople !== undefined) setTlPeopleInput(value.tlPeople);
    if (value.tlDays !== undefined) setTlDaysInput(value.tlDays);
    if (value.buses !== undefined) setBusInput(value.buses);
    if (value.busDays !== undefined) setBusDaysInput(value.busDays);
    if (value.mcMen !== undefined) setMcMenInput(value.mcMen);
    if (value.mcWomen !== undefined) setMcWomenInput(value.mcWomen);
    if (value.selectedIds) setSelectedIds(new Set(value.selectedIds.filter(id => query.data?.some(row => row.id === id))));
    savedSettings.current = JSON.stringify(value);
    setSettingsReady(true);
  }, [settings.data, query.data]);

  const settingsText = JSON.stringify({ personalRooms: personalRoomsInput, sharing: sharingInput, markup: markupInput, tlPeople: tlPeopleInput, tlDays: tlDaysInput, buses: busInput, busDays: busDaysInput, mcMen: mcMenInput, mcWomen: mcWomenInput, selectedIds: [...(selectedIds ?? [])].sort() });
  useEffect(() => {
    if (!settingsReady || selectedIds === null || settingsText === savedSettings.current) return;
    const result = worksheetSettingsSchema.safeParse(JSON.parse(settingsText));
    if (!result.success) { setSettingsError(true); return; }
    setSettingsSaving(true);
    let active = true;
    const timer = setTimeout(async () => {
      const { error } = await supabase.from('team_worksheet_settings').upsert({ id: 'shared', data: result.data, updated_at: new Date().toISOString() });
      if (!active) return;
      if (!error) savedSettings.current = settingsText;
      setSettingsError(Boolean(error)); setSettingsSaving(false);
      if (!error) await qc.invalidateQueries({ queryKey: ['team', 'worksheet-backups'] });
    }, 800);
    return () => { active = false; clearTimeout(timer); };
  }, [settingsText, settingsReady, selectedIds, retrySettings, qc]);

  const activeSet = selectedIds ?? new Set<string>();
  const pax = packageParticipantCount(Number(personalRoomsInput), Number(sharingInput));
  const parsedMarkup = Number(markupInput);
  const markupPercent = Number.isFinite(parsedMarkup) && markupInput.trim() !== '' && parsedMarkup >= 0 ? Math.min(200, parsedMarkup) : 0;
  const crew = crewCount({ people: Number(tlPeopleInput), days: Number(tlDaysInput) });
  const mc = { men: Number(mcMenInput), women: Number(mcWomenInput) };
  const mcQuantity = mcPeople(mc);
  const bus = busCount({ buses: Number(busInput), days: Number(busDaysInput) });
  const pricedCount = rows.filter((r) => r.price !== null).length;
  const emptyCount = rows.length - pricedCount;
  const grandTotal = selectedBasePriceTotal(rows, activeSet, pax, crew, mc, bus);
  const grandTotalMarkup = applyMarkup(grandTotal, markupPercent) ?? 0;

  function toggleRow(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev ?? []);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function pickEntertainment(chosenId: string | null) {
    setSelectedIds((prev) => {
      const next = new Set(prev ?? []);
      for (const ent of entertainmentRows) next.delete(ent.id);
      if (chosenId) next.add(chosenId);
      return next;
    });
  }

  function pickDecoration(chosenId: string | null) {
    setSelectedIds((prev) => {
      const next = new Set(prev ?? []);
      for (const dec of decorationRows) next.delete(dec.id);
      if (chosenId) next.add(chosenId);
      return next;
    });
  }

  const refresh = () => qc.invalidateQueries({ queryKey: ['team', 'team_base_prices'] });

  async function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const category = String(form.get('category') ?? '').trim();
      const item = String(form.get('item') ?? '').trim();
      if (!category || !item) throw new Error('Kategori dan nama item wajib diisi.');
      const price = parseOptionalPrice(String(form.get('price') ?? ''));
      const nextOrder = rows.length ? Math.max(...rows.map((r) => r.sort_order)) + 1 : 1;
      const { error } = await supabase.from('team_base_prices').insert({
        sort_order: nextOrder,
        category,
        item,
        details: String(form.get('details') ?? '').trim(),
        price,
        unit: String(form.get('unit') ?? '').trim(),
        notes: String(form.get('notes') ?? '').trim(),
      });
      if (error) throw new Error('Data belum bisa disimpan.');
      toast.success('Harga dasar ditambahkan');
      setAdding(false);
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Gagal menyimpan.');
    } finally {
      setBusy(false);
    }
  }

  function startEdit(row: BasePriceRow) {
    setEditingId(row.id);
    setEditPrice(row.price === null ? '' : String(row.price));
    setEditUnit(row.unit);
    setEditNotes(row.notes);
  }

  async function saveEdit(id: string) {
    setBusy(true);
    try {
      const price = parseOptionalPrice(editPrice);
      const { error } = await supabase
        .from('team_base_prices')
        .update({ price, unit: editUnit.trim(), notes: editNotes.trim(), updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw new Error('Perubahan belum bisa disimpan.');
      toast.success('Harga dasar diperbarui');
      setEditingId(null);
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Gagal memperbarui.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus item harga dasar ini?')) return;
    const { error } = await supabase.from('team_base_prices').delete().eq('id', id);
    if (error) return toast.error('Item belum bisa dihapus.');
    await refresh();
  }

  return (
    <section className="team-base-prices mt-4 min-w-0">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:flex sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Tag className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-semibold">Penyusunan Paket</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Layanan kegiatan dan anggaran paket.
            </p>
          </div>
        </div>
        <Button size="sm" variant={adding ? 'outline' : 'default'} onClick={() => setAdding((v) => !v)}>
          <Plus />
          {adding ? 'Tutup' : 'Tambah'}
        </Button>
      </div>

      <TeamWorksheetBackups saving={settingsSaving || !settingsReady || settingsError} />
      <p role="status" className={`mt-3 text-xs ${settingsError || settings.isError ? 'text-destructive' : 'text-muted-foreground'}`}>
        {settingsError || settings.isError ? 'Pengali belum tersimpan. Periksa sambungan dan coba lagi.' : settingsSaving ? 'Menyimpan pengali…' : settingsReady ? 'Pengali tersimpan otomatis' : 'Memuat pengali…'}
        {(settingsError || settings.isError) && <Button variant="ghost" size="sm" onClick={() => { setRetrySettings(value => value + 1); settings.refetch(); }}>Coba lagi</Button>}
      </p>

      {!query.isLoading && rows.length > 0 && (
        <div className="mt-4 space-y-4 border-y border-border py-4">
          <section aria-label="Keterangan umum paket" className="space-y-3 border-b border-border pb-4">
            <h3 className="font-semibold">Keterangan umum paket</h3>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
                Kamar personal:
                <input type="number" inputMode="numeric" min={0} max={2000} step={1} value={personalRoomsInput} onChange={e => setPersonalRoomsInput(e.target.value)} className="team-input h-9 px-2.5 text-right" />
                <span className="text-xs font-normal text-muted-foreground">1 peserta per kamar</span>
              </label>
              <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
                Peserta sharing:
                <input type="number" inputMode="numeric" min={0} max={2000} step={1} value={sharingInput} onChange={e => setSharingInput(e.target.value)} className="team-input h-9 px-2.5 text-right" />
              </label>
              <div className="col-span-2 min-w-0 lg:col-span-1">
                <p className="text-sm font-semibold">Total peserta</p>
                <p className="mt-1 text-xl font-semibold text-primary">{pax} pax</p>
              </div>
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-[auto_minmax(0,1fr)]">
              <dt className="font-semibold">17 Desember 2026</dt><dd className="text-muted-foreground">Malam menginap</dd>
              <dt className="font-semibold">18 Desember 2026</dt><dd className="text-muted-foreground">Sarapan, makan siang, gala dinner</dd>
              <dt className="font-semibold">19 Desember 2026</dt><dd className="text-muted-foreground">Sarapan</dd>
            </dl>
          </section>
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              {rows.length} item · {pricedCount} sudah ada harga · {emptyCount} belum diisi
            </p>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <label className="grid min-w-0 gap-1.5 text-sm">
                <span className="font-semibold">Jumlah pax:</span>
                <input type="number" readOnly value={pax} className="team-input h-9 w-24 px-2.5 text-right" />
              </label>
              <label className="grid min-w-0 gap-1.5 text-sm">
                <span className="font-semibold">Mark up (%):</span>
                <input type="number" inputMode="decimal" min={0} max={200} step="any" value={markupInput} onChange={(e) => setMarkupInput(e.target.value)} className="team-input h-9 w-20 px-2.5 text-right" />
              </label>
              <label className="grid min-w-0 gap-1.5 text-sm">
                <span className="font-semibold">Jumlah TL:</span>
                <input type="number" inputMode="numeric" min={1} max={200} value={tlPeopleInput} onChange={(e) => setTlPeopleInput(e.target.value)} className="team-input h-9 w-16 px-2.5 text-right" />
              </label>
              <label className="grid min-w-0 gap-1.5 text-sm">
                <span className="font-semibold">Hari TL:</span>
                <input type="number" inputMode="numeric" min={1} max={60} value={tlDaysInput} onChange={(e) => setTlDaysInput(e.target.value)} className="team-input h-9 w-16 px-2.5 text-right" />
              </label>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            TL (tour leader) dihitung per orang per hari: {crew.people} orang × {crew.days} hari × harga per orang per hari — bukan dikalikan jumlah pax.
          </p>
          {rows.some(row => isMcItem(row.item)) && (
            <div className="space-y-3 border-t border-border pt-3">
              <p className="text-sm font-semibold">Formasi MC · {mcQuantity} orang</p>
              <div className="flex flex-wrap gap-1.5">
                {TEAM_MC_FORMATIONS.map(formation => (
                  <Button key={formation.id} type="button" size="sm" variant={mc.men === formation.men && mc.women === formation.women ? 'default' : 'outline'} onClick={() => { setMcMenInput(String(formation.men)); setMcWomenInput(String(formation.women)); }}>
                    {formation.name}
                  </Button>
                ))}
                <Button type="button" size="sm" variant={mcQuantity === 0 ? 'default' : 'ghost'} onClick={() => { setMcMenInput('0'); setMcWomenInput('0'); }}>Tanpa MC</Button>
              </div>
              <div className="grid grid-cols-2 gap-3 lg:max-w-lg">
                <label className="grid min-w-0 gap-1.5 text-sm">
                  <span className="font-semibold">MC pria:</span>
                  <input type="number" inputMode="numeric" min={0} step={1} value={mcMenInput} onChange={e => setMcMenInput(e.target.value)} className="team-input h-9 w-20 px-2.5 text-right" />
                </label>
                <label className="grid min-w-0 gap-1.5 text-sm">
                  <span className="font-semibold">MC wanita:</span>
                  <input type="number" inputMode="numeric" min={0} step={1} value={mcWomenInput} onChange={e => setMcWomenInput(e.target.value)} className="team-input h-9 w-20 px-2.5 text-right" />
                </label>
              </div>
            </div>
          )}
          {rows.some(row => isPerBusPerDayUnit(row.unit)) && (
            <div className="grid grid-cols-2 gap-3 border-t border-border pt-3 lg:max-w-lg">
              <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
                Jumlah bus:
                <input type="number" inputMode="numeric" min={1} max={200} step={1} value={busInput} onChange={e => setBusInput(e.target.value)} className="team-input h-9 px-2.5 text-right" />
              </label>
              <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
                Hari bus:
                <input type="number" inputMode="numeric" min={1} max={60} step={1} value={busDaysInput} onChange={e => setBusDaysInput(e.target.value)} className="team-input h-9 px-2.5 text-right" />
              </label>
            </div>
          )}
          {entertainmentRows.length > 0 && (
            <div className="border-t border-border pt-3">
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Pilih opsi hiburan (atau centang manual di tabel):</p>
              <div className="flex flex-wrap gap-1.5">
                {entertainmentRows.map((ent, idx) => {
                  const active = activeSet.has(ent.id);
                  return (
                    <Button key={ent.id} type="button" size="sm" variant={active ? 'default' : 'outline'} onClick={() => pickEntertainment(ent.id)}>
                      Opsi {idx + 1}: {ent.item}
                    </Button>
                  );
                })}
                <Button type="button" size="sm" variant={entertainmentRows.every((e) => !activeSet.has(e.id)) ? 'default' : 'ghost'} onClick={() => pickEntertainment(null)}>
                  Tanpa hiburan
                </Button>
              </div>
            </div>
          )}
          {decorationRows.length > 0 && (
            <div className="border-t border-border pt-3">
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Pilih opsi dekorasi (atau centang manual di tabel):</p>
              <div className="flex flex-wrap gap-1.5">
                {decorationRows.map((dec, idx) => {
                  const active = activeSet.has(dec.id);
                  return (
                    <Button key={dec.id} type="button" size="sm" variant={active ? 'default' : 'outline'} onClick={() => pickDecoration(dec.id)}>
                      Opsi {idx + 1}: {dec.item}
                    </Button>
                  );
                })}
                <Button type="button" size="sm" variant={decorationRows.every((d) => !activeSet.has(d.id)) ? 'default' : 'ghost'} onClick={() => pickDecoration(null)}>
                  Tanpa dekorasi
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {adding && (
        <form onSubmit={handleAdd} className="mt-4 space-y-3 rounded-lg border border-border bg-card p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Kategori *</span>
              <input name="category" list="team-price-categories" required placeholder="Kategori baru atau yang sudah ada" className="team-input" />
              <datalist id="team-price-categories">
                {[...new Set(rows.map(row => row.category))].map(category => <option key={category} value={category} />)}
              </datalist>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Item / Kebutuhan *</span>
              <input name="item" required placeholder="mis. Bus, Rafting, MC" className="team-input" />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Rincian</span>
            <input name="details" placeholder="Keterangan singkat item" className="team-input" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Harga dasar (Rp, boleh kosong)</span>
              <input name="price" type="number" inputMode="numeric" min={0} step="1" placeholder="Kosongkan jika belum ada" className="team-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Satuan</span>
              <input name="unit" list="team-price-units" placeholder="mis. per pax, paket, per orang per hari" className="team-input" />
              <datalist id="team-price-units">
                {['per pax', 'per orang', 'per orang per hari', 'per bus per hari', 'paket', 'per hari'].map(unit => <option key={unit} value={unit} />)}
              </datalist>
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Catatan</span>
            <input name="notes" placeholder="Catatan tambahan (opsional)" className="team-input" />
          </label>
          <Button type="submit" disabled={busy} className="w-full">
            {busy && <LoaderCircle className="animate-spin" />}
            Simpan
          </Button>
        </form>
      )}

      {query.isLoading && (
        <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />
          Memuat daftar harga dasar…
        </p>
      )}

      {query.isError && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          Daftar harga dasar gagal dimuat.
        </p>
      )}

      {!query.isLoading && !query.isError && rows.length === 0 && (
        <p className="mt-6 text-sm text-muted-foreground">Belum ada data harga dasar. Tekan Tambah untuk mengisi.</p>
      )}

      {!query.isLoading && !query.isError && rows.length > 0 && (
        <div role="tablist" aria-label="Pilihan hotel" className="mt-4 grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
          {([['sabda', 'Sabda Alam · 16–18 Des'], ['dariza', 'Danau Dariza · 17–19 Des'], ['cahaya', 'Cahaya Villa · 20–22 Des']] as const).map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={hotelTab === key} onClick={() => setHotelTab(key)}
              className={`min-w-0 truncate rounded-full border px-4 py-2 text-sm font-semibold ${hotelTab === key ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground'}`}>
              {label}
            </button>
          ))}
          {(() => {
            const priced = tabRows.filter((r) => r.price !== null);
            const allOn = priced.length > 0 && priced.every((r) => activeSet.has(r.id));
            return (
              <button type="button" onClick={() => setSelectedIds((prev) => {
                const next = new Set(prev ?? []);
                priced.forEach((r) => (allOn ? next.delete(r.id) : next.add(r.id)));
                return next;
              })} className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold sm:ml-auto">
                {allOn ? 'Batalkan semua' : 'Pilih semua'}
              </button>
            );
          })()}
        </div>
      )}

      {!query.isLoading && !query.isError && rows.length > 0 && (
        <div aria-label="Keuntungan per hotel" className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {hotelProfits.map((h) => (
            <button key={h.key} type="button" onClick={() => setHotelTab(h.key)}
              className={`rounded-lg border p-3 text-left text-sm ${hotelTab === h.key ? 'border-primary bg-primary/5' : 'border-border bg-card'}`}>
              <span className="block font-semibold">{{ sabda: 'Sabda Alam', dariza: 'Danau Dariza', cahaya: 'Cahaya Villa' }[h.key]}</span>
              <span className="block break-words text-muted-foreground">Dasar Rp{h.base.toLocaleString('id-ID')} · Jual Rp{h.sell.toLocaleString('id-ID')}</span>
              <span className="block font-semibold text-primary">Keuntungan Rp{h.profit.toLocaleString('id-ID')}</span>
            </button>
          ))}
        </div>
      )}

      {!query.isLoading && !query.isError && rows.length > 0 && (
        <div role="region" aria-label="Tabel harga dasar" tabIndex={0} className="mt-4 max-w-full overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                <th className="w-10 px-3 py-2.5 text-center font-semibold">
                  {(() => {
                    const priced = tabRows.filter((r) => r.price !== null);
                    const allOn = priced.length > 0 && priced.every((r) => activeSet.has(r.id));
                    return (
                      <label className="flex flex-col items-center gap-1">
                        <input type="checkbox" aria-label="Centang semua" className="size-4" checked={allOn}
                          onChange={() => setSelectedIds((prev) => {
                            const next = new Set(prev ?? []);
                            priced.forEach((r) => (allOn ? next.delete(r.id) : next.add(r.id)));
                            return next;
                          })} />
                        Semua
                      </label>
                    );
                  })()}
                </th>
                <th className="px-3 py-2.5 font-semibold">Kategori</th>
                <th className="min-w-60 px-3 py-2.5 font-semibold">Item / Rincian</th>
                <th className="px-3 py-2.5 text-right font-semibold">Harga Dasar</th>
                <th className="px-3 py-2.5 font-semibold">Satuan</th>
                <th className="px-3 py-2.5 text-right font-semibold">Total Dasar</th>
                <th className="px-3 py-2.5 text-right font-semibold">Mark Up (+{markupPercent}%)</th>
                <th className="px-3 py-2.5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {tabRows.map((row) => {
                const showDetails = row.details && row.details.toLowerCase() !== row.item.toLowerCase();
                const isEditing = editingId === row.id;
                const isSelected = activeSet.has(row.id);
                const numericPrice = row.price === null ? null : Number(row.price);
                const mcRow = isMcItem(row.item);
                const subtotal = basePriceRowSubtotal(row, pax, crew, mc, bus);
                const markedUp = applyMarkup(subtotal, markupPercent);
                const multiplierLabel = mcRow ? `× ${mcQuantity} MC (${Math.max(0, Math.floor(mc.men)) || 0} pria + ${Math.max(0, Math.floor(mc.women)) || 0} wanita)` : basePriceMultiplierLabel(row.unit, pax, crew, bus);

                if (isEditing) {
                  return (
                    <tr key={row.id} className="bg-muted/20">
                      <td colSpan={8} className="p-3">
                        <div className="space-y-3">
                          <p className="text-sm font-semibold">
                            {row.category} · {row.item}
                            {showDetails ? ` — ${row.details}` : ''}
                          </p>
                          <div className="grid gap-3 sm:grid-cols-3">
                            <label className="block">
                              <span className="mb-1 block text-xs font-semibold text-muted-foreground">Harga dasar (Rp)</span>
                              <input type="number" inputMode="numeric" min={0} step="1" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} placeholder="Kosongkan jika belum ada" className="team-input" />
                            </label>
                            <label className="block">
                              <span className="mb-1 block text-xs font-semibold text-muted-foreground">Satuan</span>
                              <input value={editUnit} onChange={(e) => setEditUnit(e.target.value)} placeholder="mis. per pax, paket, per hari" className="team-input" />
                            </label>
                            <label className="block">
                              <span className="mb-1 block text-xs font-semibold text-muted-foreground">Catatan</span>
                              <input value={editNotes} onChange={(e) => setEditNotes(e.target.value)} className="team-input" />
                            </label>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" disabled={busy} onClick={() => saveEdit(row.id)}>
                              <Check className="size-4" />
                              Simpan
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                              <X className="size-4" />
                              Batal
                            </Button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={row.id} className={`align-top ${isSelected ? '' : 'opacity-50'}`}>
                    <td className="px-3 py-3 text-center">
                      <input type="checkbox" aria-label={`Sertakan ${row.item}`} checked={isSelected} onChange={() => toggleRow(row.id)} className="size-4 accent-primary" />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-medium text-muted-foreground">{row.category}</td>
                    <td className="px-3 py-3">
                      <p className="font-semibold text-foreground">{row.item}</p>
                      {showDetails && <p className="mt-0.5 text-xs text-muted-foreground">{row.details}</p>}
                      {row.notes && <p className="mt-0.5 text-xs text-muted-foreground">{row.notes}</p>}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right">
                      {numericPrice !== null ? (
                        <span className="font-medium">{teamCurrency(numericPrice)}</span>
                      ) : (
                        <span className="italic text-muted-foreground">Belum diisi</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">{mcRow ? 'per MC' : row.unit || '—'}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right">
                      {!isSelected ? (
                        <span className="text-xs italic text-muted-foreground">Tidak dihitung</span>
                      ) : subtotal !== null ? (
                        <div>
                          <p className="font-semibold text-foreground">{teamCurrency(subtotal)}</p>
                          {multiplierLabel && <p className="text-xs text-muted-foreground">{multiplierLabel}</p>}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right">
                      {!isSelected ? (
                        <span className="text-xs italic text-muted-foreground">—</span>
                      ) : markedUp !== null ? (
                        <span className="font-semibold text-primary">{teamCurrency(markedUp)}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right">
                      <div className="inline-flex items-center">
                        <Button size="icon" variant="ghost" aria-label={`Ubah ${row.item}`} onClick={() => startEdit(row)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button size="icon" variant="ghost" aria-label={`Hapus ${row.item}`} onClick={() => handleDelete(row.id)} className="text-muted-foreground">
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-border bg-muted/30 font-semibold">
                <td colSpan={5} className="px-3 py-3 text-right whitespace-normal">
                  Total item terpilih ({pax} pax · TL {crew.people} orang × {crew.days} hari · MC {mcQuantity} orang)
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right">{teamCurrency(grandTotal)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right text-primary">{teamCurrency(grandTotalMarkup)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
      {!query.isLoading && !query.isError && rows.length > 0 && <TeamPackageEditor hotelOptions={(['sabda', 'dariza', 'cahaya'] as const).map((key) => {
        const others = Object.entries(hotelNames).filter(([k]) => k !== key).map(([, n]) => n);
        return { label: { sabda: 'Sabda Alam', dariza: 'Danau Dariza', cahaya: 'Cahaya Villa' }[key], dates: { sabda: '16–18 Desember 2026', dariza: '17–19 Desember 2026', cahaya: '20–22 Desember 2026' }[key], rows: rows.filter((r) => activeSet.has(r.id) && r.price !== null && !others.some((n) => `${r.category} ${r.details ?? ''}`.toLowerCase().includes(n))) };
      }).filter((o) => o.rows.some((r) => r.category.toLowerCase().includes(o.label.toLowerCase())))} rows={tabRows.filter(row => activeSet.has(row.id))} pax={pax} crew={crew} mc={mc} bus={bus} markup={markupPercent} />}
    </section>
  );
}