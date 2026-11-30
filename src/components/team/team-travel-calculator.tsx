import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Calculator, LoaderCircle, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listTeamTravelPlans } from "@/lib/travel-plan.functions";
import { busTotal, crewLine, crewPayroll, lineTotal, packageContents, planForPax, planWithCrew, teamPackageCost } from "@/lib/travel-plan-cost";

const rp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");
const clamp = (value: string, min: number, max: number, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) && value.trim() !== "" ? Math.min(max, Math.max(min, n)) : fallback;
};

export default function TeamTravelCalculator() {
  const fetchPlans = useServerFn(listTeamTravelPlans);
  const query = useQuery({ queryKey: ["team-travel-plans"], queryFn: () => fetchPlans() });
  const plans = query.data?.plans ?? [];
  const [code, setCode] = useState("");
  const [packageId, setPackageId] = useState("");
  const [pax, setPax] = useState("");
  const [fee, setFee] = useState("");
  const [crewPeople, setCrewPeople] = useState("");
  const [crewDays, setCrewDays] = useState("");
  const [crewRate, setCrewRate] = useState("");

  const entry = plans.find((item) => item.code === code) ?? plans[0];
  const source = entry?.plan;
  const paxCount = source ? Math.floor(clamp(pax, 1, 2000, source.pax)) : 0;
  const feePercent = source ? clamp(fee, 0, 100, source.feePercent) : 0;
  const sourceCrew = source ? crewLine(source)?.crew : undefined;
  const crew = sourceCrew ? crewPayroll({ people: clamp(crewPeople, 0, 200, sourceCrew.people), days: clamp(crewDays, 0, 60, sourceCrew.days), dailyRate: clamp(crewRate, 0, 100_000_000, sourceCrew.dailyRate) }) : null;
  const plan = useMemo(() => {
    if (!source) return null;
    const scaled = planForPax(source, paxCount);
    return crew ? planWithCrew(scaled, crew) : scaled;
  }, [source, paxCount, crew?.people, crew?.days, crew?.dailyRate]);
  const pkg = plan?.packages.find((item) => item.id === packageId) ?? plan?.packages.find((item) => item.recommended) ?? plan?.packages[0];

  const head = <div className="flex items-start gap-3">
    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Calculator className="size-5" /></span>
    <div><h2 className="text-xl font-semibold">Kalkulator Tour & Travel</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Hitungan otomatis dari rencana klien yang dikunci: harga dasar, mark up, keuntungan, dan penggajian tim tour leader. Hanya untuk tim.</p></div>
  </div>;

  if (query.isPending) return <section className="mt-4">{head}<p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Memuat rencana klien…</p></section>;
  if (query.isError || !entry || !source || !plan || !pkg) return <section className="mt-4">{head}<p role="alert" className="mt-6 text-sm text-destructive">{query.isError ? "Rencana klien gagal dimuat." : "Belum ada rencana klien."}</p>{query.isError && <Button type="button" size="sm" variant="outline" className="mt-3" onClick={() => query.refetch()}>Coba lagi</Button>}</section>;

  const result = teamPackageCost(plan, pkg, feePercent);
  const contents = packageContents(plan, pkg);
  const crewChanged = !!crew && !!sourceCrew && crew.total !== crewPayroll(sourceCrew).total;
  const changed = paxCount !== source.pax || feePercent !== source.feePercent || crewChanged;
  const reset = () => { setPax(""); setFee(""); setCrewPeople(""); setCrewDays(""); setCrewRate(""); };

  return <section className="mt-4">
    {head}

    <div className="mt-5 rounded-lg border border-border bg-card p-4 text-sm">
      {plans.length > 1 ? <label className="block"><span className="mb-2 block font-semibold">Rencana klien</span><select className="team-input" value={entry.code} onChange={(event) => { setCode(event.target.value); setPackageId(""); reset(); }}>{plans.map((item) => <option key={item.code} value={item.code}>{item.plan.client} — {item.plan.title}</option>)}</select></label>
        : <p className="font-semibold">{source.client} — {source.title}</p>}
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{source.dates} · rencana awal {source.pax} peserta · kode akses klien <b className="text-foreground">{entry.code}</b></p>
    </div>

    <fieldset className="mt-5"><legend className="text-sm font-semibold">Paket</legend>
      <div className="mt-2 flex flex-wrap gap-2">{plan.packages.map((item) => <Button type="button" key={item.id} size="sm" variant={item.id === pkg.id ? "default" : "outline"} aria-pressed={item.id === pkg.id} onClick={() => setPackageId(item.id)}>{item.name}</Button>)}</div>
    </fieldset>

    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className="block"><span className="mb-2 block text-sm font-semibold">Jumlah peserta</span><input className="team-input" type="number" inputMode="numeric" min={1} max={2000} placeholder={String(source.pax)} value={pax} onChange={(event) => setPax(event.target.value)} /></label>
      <label className="block"><span className="mb-2 block text-sm font-semibold">Mark up (%)</span><input className="team-input" type="number" inputMode="decimal" min={0} max={100} placeholder={String(source.feePercent)} value={fee} onChange={(event) => setFee(event.target.value)} /></label>
    </div>
    {changed && <p className="mt-3 text-xs leading-5 text-muted-foreground">Simulasi: angka di sini berbeda dari rencana awal. Halaman klien tetap memakai {source.pax} peserta dan mark up {source.feePercent}%. <Button type="button" variant="link" size="sm" onClick={reset}>Kembalikan</Button></p>}

    <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Harga dasar</p><p className="mt-1 text-lg font-bold">{rp(result.base)}</p><p className="mt-0.5 text-xs text-muted-foreground">Vendor + gaji tour leader</p></div>
      <div className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Mark up {feePercent}%</p><p className="mt-1 text-lg font-bold">{rp(result.markup)}</p><p className="mt-0.5 text-xs text-muted-foreground">Dari dasar penawaran {rp(result.quotedBase)}</p></div>
      <div className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Harga jual ke klien</p><p className="mt-1 text-lg font-bold text-primary">{rp(result.bill)}</p><p className="mt-0.5 text-xs text-muted-foreground">{rp(result.perPax)} per orang</p></div>
      <div className="rounded-lg border border-primary/30 bg-primary/5 p-4"><p className="flex items-center gap-1 text-xs text-muted-foreground"><TrendingUp className="size-3.5" />Keuntungan</p><p className="mt-1 text-lg font-bold text-primary">{rp(result.profit)}</p><p className="mt-0.5 text-xs text-muted-foreground">{result.profitShare.toLocaleString("id-ID", { maximumFractionDigits: 1 })}% dari harga jual · {rp(result.profitPerPax)} per orang</p></div>
    </div>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <div className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">DP {result.dpPercent}%</p><p className="mt-1 font-bold">{rp(result.dp)}</p></div>
      <div className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Pelunasan{plan.payment ? ` · ${plan.payment.balanceDue}` : ""}</p><p className="mt-1 font-bold">{rp(result.balance)}</p></div>
    </div>

    {crew && sourceCrew && <div className="mt-5 rounded-lg border border-border bg-card p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold"><Users className="size-4 text-primary" />Penggajian tim tour leader</h3>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">Anggaran klien {rp(result.crewBudget)} · selisih anggaran dan gaji {rp(result.crewMargin)}. Gaji mengubah keuntungan, bukan tagihan klien.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="block"><span className="mb-2 block text-sm font-semibold">Jumlah tour leader</span><input className="team-input" type="number" inputMode="numeric" min={0} max={200} placeholder={String(sourceCrew.people)} value={crewPeople} onChange={(event) => setCrewPeople(event.target.value)} /></label>
        <label className="block"><span className="mb-2 block text-sm font-semibold">Hari kerja</span><input className="team-input" type="number" inputMode="numeric" min={0} max={60} placeholder={String(sourceCrew.days)} value={crewDays} onChange={(event) => setCrewDays(event.target.value)} /></label>
        <label className="block"><span className="mb-2 block text-sm font-semibold">Gaji per orang per hari (Rp)</span><input className="team-input" type="number" inputMode="numeric" min={0} step={50000} placeholder={String(sourceCrew.dailyRate)} value={crewRate} onChange={(event) => setCrewRate(event.target.value)} /></label>
      </div>
      <ul className="mt-4 divide-y divide-border text-sm">
        <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><span className="min-w-0">Gaji per orang<span className="block text-xs text-muted-foreground">{crew.days} hari × {rp(crew.dailyRate)}</span></span><span className="shrink-0 font-semibold">{rp(crew.perPerson)}</span></li>
        <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2 font-semibold"><span className="min-w-0">Total gaji tim<span className="block text-xs font-normal text-muted-foreground">{crew.people} orang × {rp(crew.perPerson)}</span></span><span className="shrink-0">{rp(crew.total)}</span></li>
      </ul>
    </div>}

    <div className="mt-5 rounded-lg border border-border bg-card p-4">
      <h3 className="text-sm font-semibold">Rincian harga dasar · {pkg.name}</h3>
      <ul className="mt-3 divide-y divide-border text-sm">
        {contents.bus && <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><span className="min-w-0">{contents.bus.name}<span className="block text-xs text-muted-foreground">{contents.bus.buses} bus × {contents.bus.days} hari × {rp(contents.bus.pricePerBusPerDay)}</span></span><span className="shrink-0 font-semibold">{rp(busTotal(contents.bus))}</span></li>}
        {contents.included.map((line) => <li key={line.item} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><span className="min-w-0">{line.crew ? "Gaji tim tour leader" : line.item}<span className="block text-xs text-muted-foreground">{line.crew ? `${line.crew.people} orang × ${line.crew.days} hari × ${rp(line.crew.dailyRate)}` : `${line.qty} ${line.unit} × ${rp(line.price)}`}</span></span><span className="shrink-0 font-semibold">{rp(line.crew ? crewPayroll(line.crew).total : lineTotal(line))}</span></li>)}
        <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2 font-semibold"><span>Harga dasar</span><span>{rp(result.base)}</span></li>
      </ul>
      <p className="mt-3 border-t border-border pt-3 text-xs leading-5 text-muted-foreground">Dasar penawaran {rp(result.quotedBase)} + mark up {rp(result.markup)} = harga jual {rp(result.bill)}. Keuntungan = harga jual − biaya vendor − gaji aktual. Harga masih perkiraan sampai vendor mengonfirmasi.</p>
    </div>

    <div className="mt-4 rounded-lg border border-border p-4">
      <h3 className="text-sm font-semibold">Perbandingan paket · {paxCount} peserta</h3>
      <ul className="mt-3 divide-y divide-border text-sm">{plan.packages.map((item) => { const cost = teamPackageCost(plan, item, feePercent); return <li key={item.id} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><span className="font-medium">{item.name}</span><span className="text-xs text-muted-foreground">Dasar {rp(cost.base)} · Untung {rp(cost.profit)} · <b className="text-primary">Jual {rp(cost.bill)}</b></span></li>; })}</ul>
    </div>
  </section>;
}
