import { useEffect, useState } from "react";
import { Lock, LockOpen, MapPinned, BedDouble, Bus, Compass, CircleCheck, ShoppingBag, Check, Award, X, Link2, Clapperboard, Camera, Drum, Guitar, Mic, MicVocal, Music2, Wallet, CalendarClock, ScrollText, PanelsTopLeft, Palette, FileCheck2, MessagesSquare } from "lucide-react";
import landscapeUrl from "@/assets/tour-travel-landscape.webp";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { openTravelPlan } from "@/lib/travel-plan.functions";
import { useServerFn } from '@tanstack/react-start';
import ClientPackageView from './client-package-view';
import type { ClientPackage, ClientPackageOption } from '@/lib/client-package';
import { packageContents, packageTotal, packagePayment, packageSummaryLines, summaryRowCount, type TravelPlan } from "@/lib/travel-plan-cost";

const rp = (n: number) => "Rp " + n.toLocaleString("id-ID");

export function ClientPlan() {
  const [code, setCode] = useState("");
  const [plan, setPlan] = useState<TravelPlan | null>(null);
  const [clientPackage, setClientPackage] = useState<ClientPackage | null>(null);
  const openPlan = useServerFn(openTravelPlan);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    try { const r = await openPlan({ data: { code } }); if (r.plan || r.clientPackage) { setPlan(r.plan); setClientPackage(r.clientPackage); } else setError("Kode tidak cocok. Tanyakan kode ke tim Nempo."); }
    catch { setError("Gagal membuka. Coba lagi."); } finally { setBusy(false); }
  };

  return <section id="travel-klien" data-no-deer className="mx-auto min-h-[70vh] max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
    <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-primary">{plan || clientPackage ? <LockOpen className="size-4" /> : <Lock className="size-4" />}RENCANA & HARGA KLIEN</p>
    {!plan && !clientPackage ? <div className="mt-3 max-w-xl">
      <h2 className="tp-title text-3xl sm:text-4xl">Perencanaan dan harga khusus klien</h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Halaman ini hanya untuk klien yang sudah berkonsultasi. Masukkan kode akses dari tim Nempo.</p>
      <form onSubmit={submit} className="mt-5 flex gap-2">
        <label htmlFor="travel-code" className="sr-only">Kode akses</label>
        <input id="travel-code" autoComplete="off" maxLength={40} value={code} onChange={e => setCode(e.target.value)} placeholder="Kode akses" className="min-h-12 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-base" />
        <Button type="submit" size="lg" disabled={busy || !code.trim()}>{busy ? "Membuka…" : "Buka"}</Button>
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    </div> : plan ? <PlanView plan={plan} hotelOptions={clientPackage?.options} /> : clientPackage ? <ClientPackageView value={clientPackage} /> : null}
  </section>;
}

function SectionHead({ no, eyebrow, title, desc, id }: { no: string; eyebrow: string; title: string; desc?: string; id?: string }) {
  return <header className="grid gap-4">
    <p className="tp-eyebrow flex items-baseline gap-3"><span className="tp-num">{no}</span>{eyebrow}</p>
    <div className="min-w-0">
      <h3 id={id} className="tp-title text-2xl sm:text-[2rem]">{title}</h3>
      {desc ? <p className="mt-3 max-w-2xl text-[0.95rem] leading-7 text-muted-foreground">{desc}</p> : null}
    </div>
  </header>;
}

function PlanView({ plan, hotelOptions }: { plan: TravelPlan; hotelOptions?: ClientPackageOption[] }) {
  return <div className="tp-doc mt-4">
    <div className="travel-hero relative isolate overflow-hidden rounded-[2rem]">
      <img src={landscapeUrl} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="tp-hero-shade absolute inset-0 -z-10" />
      <div className="flex min-h-[420px] flex-col justify-between gap-10 p-6 sm:min-h-[480px] sm:p-12">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
          <p className="tp-hero-eyebrow min-w-0">Nempo Tour & Travel</p>
          <span className="tp-hero-chip shrink-0">Khusus klien ✦ Nempo</span>
        </div>
        <div>
          <p className="tp-hero-eyebrow">Disiapkan untuk {plan.client}</p>
          <h2 className="tp-hero-title mt-4 max-w-3xl text-4xl sm:text-6xl">{plan.title}</h2>
        </div>
        <dl className="tp-hero-facts grid grid-cols-2 sm:grid-cols-4">
          {[["Tanggal", plan.dates], ["Peserta", `${plan.pax} orang`], ["Destinasi", "Garut, Jawa Barat"], ["Status", plan.status]].map(([k, v]) => <div key={k} className="min-w-0 px-4 py-3 sm:px-5">
            <dt className="text-[0.68rem] font-medium uppercase tracking-[0.16em] opacity-70">{k}</dt>
            <dd className="mt-1 text-sm font-semibold leading-5">{v}</dd>
          </div>)}
        </dl>
      </div>
    </div>

    <section className="tp-section">
      <SectionHead no="01" eyebrow="Konsep" title="Pilihan konsep acara" desc="Tiga arah suasana yang bisa dipilih atau dipadukan. Detail dekorasi dan aktivitas disesuaikan setelah konsep disepakati." />
      <div className="tp-grid mt-8 md:grid-cols-3">{plan.concepts.map((c, i) => <article key={c.name} className="tp-cell flex flex-col">
        <p className="tp-meta">Konsep {String(i + 1).padStart(2, "0")} · {c.mood}</p>
        <p className="mt-4 text-xl font-semibold tracking-tight">{c.name}</p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{c.description}</p>
        <ul className="mt-5 space-y-2 border-t border-border pt-4 text-sm">{c.highlights.map(h => <li key={h} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={2} />{h}</li>)}</ul>
      </article>)}</div>
    </section>

    <section className="tp-section">
      <SectionHead no="02" eyebrow="Itinerary" title="Rancangan perjalanan" desc={plan.payment ? "Jadwal masih rancangan — rundown resmi dengan jam pasti, nama vendor, dan kontak lapangan dikirim setelah DP diterima." : undefined} />
      <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-6">{plan.itinerary.map((d, i) => <li key={d.day} className="tp-day">
        <p className="tp-meta flex items-center gap-2"><MapPinned className="size-3.5" />Hari {i + 1}</p>
        <h4 className="mt-2 text-lg font-semibold tracking-tight">{d.day}</h4>
        <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">{d.items.map(it => <li key={it} className="tp-step">{it}</li>)}</ul>
      </li>)}</ol>
      <div className="tp-grid mt-10 md:grid-cols-3">
        <Info icon={BedDouble} title="Penginapan" text={plan.rooms} />
        <Info icon={Compass} title="Aktivitas tambahan" text={plan.extraActivities.join(" · ")} />
        <Info icon={ShoppingBag} title="Oleh-oleh" text={plan.souvenir} />
      </div>
      {plan.agendaOptions?.length ? <div className="mt-10" data-no-deer>
        <h4 className="tp-title text-xl sm:text-2xl">Agenda lain untuk momen yang lebih berarti</h4>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">Pilihan tambahan, bukan seluruhnya masuk rundown atau harga paket. Bisa menggantikan atau melengkapi kegiatan setelah durasi, vendor, dan anggarannya disepakati.</p>
        <div className="tp-grid mt-6 md:grid-cols-2">{plan.agendaOptions.map(a => { const Icon = AGENDA_ICONS[a.id] ?? Compass; return <article key={a.id} className="tp-cell flex flex-col">
          <div className="flex items-center gap-3"><span className="tp-icon grid size-10 shrink-0 place-items-center rounded-full"><Icon className="size-[18px]" strokeWidth={1.5} /></span><p className="tp-meta">{a.timing}</p></div>
          <h5 className="mt-4 text-lg font-semibold">{a.name}</h5>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{a.description}</p>
          <p className="mt-5 border-t border-border pt-4 text-xs leading-6 text-muted-foreground"><span className="font-semibold text-foreground">Perlu disepakati: </span>{a.requirements}</p>
          {!a.includedByDefault ? <p className="mt-auto pt-3 text-xs font-medium text-primary">Opsional · biaya mengikuti lingkup kegiatan</p> : null}
        </article>; })}</div>
        <p className="mt-4 text-xs leading-6 text-muted-foreground">Fun games & team building sudah termasuk Paket Premium sesuai rincian paket. Agenda di atas tidak otomatis termasuk; penambahan fasilitator, perlengkapan, atau hadiah dikonfirmasi terpisah.</p>
      </div> : null}
    </section>

    <section className="tp-section" aria-labelledby="travel-pricelist" data-no-deer>
      <SectionHead no="03" id="travel-pricelist" eyebrow="Pricelist" title={hotelOptions?.length ? "Pilihan hotel & total biaya" : "Beda paket, beda yang didapat"} desc={hotelOptions?.length ? "Bandingkan total biaya dan daftar layanan yang didapat untuk masing-masing pilihan hotel." : "Hemat berisi kebutuhan inti tanpa bus. Nyaman menambah bus pariwisata dan fotografer. Premium menggunakan bus legrest, dokumentasi foto + video, merchandise, serta team building."} />
      {hotelOptions?.length ? <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {hotelOptions.map((option) => <HotelOptionCard key={option.label} plan={plan} option={option} />)}
      </div> : <PackageCarousel plan={plan} />}
      <div className="tp-callout mt-10">
        <h4 className="flex items-center gap-2 font-semibold"><ScrollText className="size-4 text-primary" />Kebutuhan acara yang masih perlu dikonfirmasi</h4>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Belum tercantum sebagai biaya tersendiri atau spesifikasinya belum ditetapkan. Tidak otomatis termasuk dalam harga paket.</p>
        <ul className="mt-5 grid gap-x-10 gap-y-3 text-sm leading-6 sm:grid-cols-2">
          {[
            "Ruang rapat, kapasitas, susunan kursi, dan durasi pemakaian.",
            "Proyektor / LED, layar, mikrofon rapat, dan operator teknis.",
            "Panggung, lighting, dekorasi tambahan, serta kebutuhan listrik.",
            "Coffee break, snack, air mineral, dan kebutuhan menu khusus.",
            "Formasi pria / wanita untuk MC; penambahan MC di luar 1 orang dihitung terpisah.",
            "Pilihan hiburan pengganti, jumlah pemain, durasi, dan kebutuhan sound system.",
            "Tim medis / P3K, cakupan asuransi selain rafting, dan rencana cuaca buruk.",
            "Jumlah hasil dokumentasi, jadwal live report, serta masa akses website bonus.",
          ].map((item, i) => <li key={item} className="grid grid-cols-[1.75rem_minmax(0,1fr)]"><span className="tp-meta pt-0.5">{String(i + 1).padStart(2, "0")}</span><span>{item}</span></li>)}
        </ul>
        <p className="mt-5 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">Belanja oleh-oleh pribadi dan tiket aktivitas tambahan di luar rincian paket belum termasuk. Konsep dekorasi, pilihan aktivitas, hiburan, dan MC di halaman ini adalah opsi penyesuaian, bukan seluruhnya fasilitas bawaan.</p>
      </div>
      <ul className="mt-6 space-y-1.5 text-xs leading-5 text-muted-foreground">{plan.notes.map(n => <li key={n}>* {n}</li>)}</ul>
    </section>

    {plan.payment ? <PaymentSection plan={plan} /> : null}

    <section className="tp-section">
      <SectionHead no={plan.payment ? "05" : "04"} eyebrow="Keunggulan" title="Kenapa bersama Nempo" />
      <ul className="tp-grid mt-8 sm:grid-cols-2">{plan.advantages.map((a, i) => <li key={a} className="tp-cell sm:last:odd:col-span-2 grid grid-cols-[2rem_minmax(0,1fr)] text-sm leading-6"><span className="tp-meta pt-0.5">{String(i + 1).padStart(2, "0")}</span><span>{a}</span></li>)}</ul>

      {plan.creativeBenefits?.length ? <div className="mt-10" data-no-deer>
        <h4 className="tp-title text-xl sm:text-2xl">Lebih dari perjalanan, pengalaman khas NEMPO</h4>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">Dukungan kreatif yang bisa disesuaikan untuk acara Anda. Lingkup layanan dan biaya disepakati bersama—terpisah dari dua bonus dokumentasi di bawah.</p>
        <div className="tp-grid mt-6 lg:grid-cols-3">{plan.creativeBenefits.map(b => { const Icon = BENEFIT_ICONS[b.id] ?? CircleCheck; return <article key={b.id} className="tp-cell flex flex-col">
          <span className="tp-icon grid size-10 place-items-center rounded-full"><Icon className="size-[18px]" strokeWidth={1.5} /></span>
          <h5 className="mt-4 text-lg font-semibold">{b.title}</h5>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{b.description}</p>
          <p className="mt-5 border-t border-border pt-4 text-xs leading-6 text-muted-foreground">{b.detail}</p>
        </article>; })}</div>
      </div> : null}

      {plan.bonus?.length ? <div className="tp-dark mt-10 rounded-2xl p-6 sm:p-10" data-no-deer>
        <p className="tp-hero-eyebrow">Bonus dari Nempo</p>
        <h4 className="tp-title mt-3 max-w-2xl text-2xl sm:text-3xl">Dokumentasi yang langsung bisa dipakai tim</h4>
        <p className="mt-3 max-w-2xl text-sm leading-7 opacity-75">Agency lain biasanya mengirim file mentah beberapa hari setelah acara. Nempo merapikannya jadi satu halaman website dan merilis laporan di hari yang sama.</p>
        <div className="mt-8 grid gap-8 md:grid-cols-2">{plan.bonus.map(b => { const Icon = BONUS_ICONS[b.id] ?? Camera; return <article key={b.id} className="tp-dark-item flex gap-4 pt-6">
          <span className="tp-dark-icon grid size-11 shrink-0 place-items-center rounded-full"><Icon className="size-5" strokeWidth={1.5} /></span>
          <div className="min-w-0">
            <p className="text-base font-semibold">{b.title}</p>
            <p className="mt-1.5 text-sm leading-6 opacity-75">{b.description}</p>
            <p className="mt-3 text-xs leading-5 opacity-60">{b.detail}</p>
          </div>
        </article>; })}</div>
      </div> : null}
    </section>

    {plan.entertainment?.length || plan.mcOptions?.length ? <section className="tp-section">
      <SectionHead no={plan.payment ? "06" : "05"} eyebrow="Hiburan & MC" title="Hiburan dan pembawa acara sesuai suasana" desc="Pilih salah satu. Formasi, durasi, dan biayanya disesuaikan dengan konsep acara dan anggaran yang diambil." />
      <div className="tp-grid mt-8 sm:grid-cols-2 lg:grid-cols-4">{plan.entertainment?.map(o => { const Icon = ENTERTAINMENT_ICONS[o.id] ?? Music2; return <article key={o.id} className="tp-cell">
        <span className="tp-icon grid size-10 place-items-center rounded-full"><Icon className="size-[18px]" strokeWidth={1.5} /></span>
        <p className="mt-5 font-semibold tracking-tight">{o.name}</p>
        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{o.description}</p>
      </article>; })}</div>
      <h4 className="tp-meta mt-10 flex items-center gap-2"><Mic className="size-3.5" />Formasi MC</h4>
      <div className="tp-grid mt-4 sm:grid-cols-2 lg:grid-cols-5">{plan.mcOptions?.map(o => <article key={o.id} className="tp-cell">
        <p className="font-semibold tracking-tight">{o.name}</p>
        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{o.description}</p>
      </article>)}</div>
    </section> : null}

  </div>;
}

function PackageCarousel({ plan }: { plan: TravelPlan }) {
  const [api, setApi] = useState<CarouselApi>();
  const [position, setPosition] = useState({ current: 1, total: 1 });
  useEffect(() => {
    if (!api) return;
    const update = () => setPosition({ current: api.selectedScrollSnap() + 1, total: api.scrollSnapList().length });
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => { api.off("select", update); api.off("reInit", update); };
  }, [api]);
  return <Carousel setApi={setApi} opts={{ align: "start", slidesToScroll: 1 }} aria-label="Pilihan paket perjalanan" className="mt-5 min-w-0">
    <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <p className="min-w-0 text-sm font-medium text-muted-foreground" aria-live="polite">{position.current} / {position.total}</p>
      <div className="flex shrink-0 gap-2">
        <CarouselPrevious aria-label="Paket sebelumnya" title="Paket sebelumnya" className="static top-auto left-auto right-auto size-9 translate-y-0 rounded-md" />
        <CarouselNext aria-label="Paket berikutnya" title="Paket berikutnya" className="static top-auto left-auto right-auto size-9 translate-y-0 rounded-md" />
      </div>
    </div>
    <CarouselContent className="-ml-4 items-stretch py-1">
      {plan.packages.map(pkg => <CarouselItem key={pkg.id} className="flex basis-full pl-4 md:basis-1/2"><PackageCard plan={plan} pkg={pkg} /></CarouselItem>)}
    </CarouselContent>
  </Carousel>;
}

function PackageCard({ plan, pkg }: { plan: TravelPlan; pkg: TravelPlan["packages"][number] }) {
  const t = packageTotal(plan, pkg);
  const contents = packageContents(plan, pkg);
  const summaryLines = packageSummaryLines(plan, pkg);
  const summaryRows = summaryRowCount(plan);
  return <article aria-label={pkg.name} className={`relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border bg-card ${pkg.recommended ? "tp-pkg-featured" : "border-border"}`}>
    <div className={`shrink-0 border-b border-border p-5 sm:p-6 ${pkg.recommended ? "tp-dark" : ""}`}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2"><p className="min-w-0 text-lg font-semibold tracking-tight">{pkg.name}</p>{pkg.recommended && <span className="tp-badge shrink-0"><Award aria-hidden className="size-3.5" />Rekomendasi</span>}</div>
      <p className="mt-1 text-xs opacity-80">{pkg.tagline}</p>
      <p className="mt-5 text-[0.68rem] font-medium uppercase tracking-[0.16em] opacity-70">Per orang</p>
      <p className="tp-figure text-3xl font-semibold">{rp(t.perPax)}</p>
      <p className="mt-1 text-sm opacity-80">Total {plan.pax} pax: <b>{rp(t.total)}</b></p>
    </div>
    <div className="flex-1 p-4 sm:p-5">
      <h4 className="text-xs font-bold uppercase tracking-wide text-primary">Ringkasan fasilitas</h4>
      <ul className="mt-3 space-y-2 text-sm leading-5">
        {summaryLines.map(item => <li key={item} className="tp-sum-row flex min-w-0 gap-2"><CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" /><span className="min-w-0">{item}</span></li>)}
        {Array.from({ length: summaryRows - summaryLines.length }).map((_, i) => <li key={`spacer-${i}`} aria-hidden className="tp-sum-row" />)}
      </ul>
      <p className="mt-3 text-xs font-medium leading-5 text-primary">Bonus: website dokumentasi & live report hari yang sama.</p>
      <details className="mt-4 border-t border-border pt-3">
      <summary className="cursor-pointer text-sm font-bold text-foreground">Lihat fasilitas lengkap & pengecualian</summary>
      <h4 className="mt-4 text-xs font-bold uppercase tracking-wide text-primary">Sudah termasuk</h4>
      <ul className="mt-4 space-y-4 text-sm">
        <li className="flex gap-2"><Bus className="mt-0.5 size-4 shrink-0 text-primary" /><div><p className="font-semibold">{contents.bus ? contents.bus.name : "Transport diatur klien"}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{contents.bus ? `${contents.bus.buses} bus × ${contents.bus.capacity} kursi · ${contents.bus.days} hari. Termasuk BBM, tol, parkir, dan driver.` : "Bus tidak termasuk harga Paket Hemat."}</p></div></li>
        {contents.included.map(line => <li key={line.item} className="flex gap-2"><CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" /><div><p className="font-semibold">{line.item}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{line.qty} {line.unit} · {line.detail}</p></div></li>)}
      </ul>
      {plan.bonus?.length ? <div className="mt-5 border-t border-border pt-4"><h4 className="text-xs font-bold uppercase tracking-wide text-primary">Bonus Nempo</h4><ul className="mt-3 space-y-2 text-sm">{plan.bonus.map(b => <li key={b.id} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" /><span>{b.title}</span></li>)}</ul><p className="mt-2 text-xs leading-5 text-muted-foreground">Lingkup hasil dan jadwal terbit dikonfirmasi sebelum hari-H; bonus tidak menggantikan layanan foto / video yang tercantum dalam paket.</p></div> : null}
      {contents.excluded.length ? <div className="mt-5 border-t border-border pt-4"><h4 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Belum termasuk</h4><ul className="mt-3 space-y-2 text-sm text-muted-foreground">{contents.excluded.map(line => <li key={line.item} className="flex gap-2"><X className="mt-0.5 size-4 shrink-0" /><span>{line.item}</span></li>)}</ul></div> : null}
      </details>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">Perkiraan untuk {plan.pax} peserta. Harga final menunggu konfirmasi vendor dan lingkup acara.</p>
    </div>
  </article>;
}

function HotelOptionCard({ plan, option }: { plan: TravelPlan; option: ClientPackageOption }) {
  const perPax = Math.round(option.total / Math.max(1, plan.pax));
  const summary = [
    `Penginapan ${option.label}${option.dates ? ` (${option.dates})` : ""}`,
    "3 Big Bus non-legrest selama 3 hari",
    "Rafting, Jeep Gunung Guntur & Fun Game",
    "Gala Dinner: Dekorasi Simpel, MC & 1 pilihan hiburan",
    "Dokumentasi kegiatan & 6 Tour Leader (3 hari)",
  ];
  return <article aria-label={option.label} className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card">
    <div className="shrink-0 border-b border-border p-5 sm:p-6">
      <p className="min-w-0 text-lg font-semibold tracking-tight">{option.label}</p>
      {option.dates && <p className="mt-1 text-xs opacity-80">{option.dates}</p>}
      <p className="mt-5 text-[0.68rem] font-medium uppercase tracking-[0.16em] opacity-70">Per orang</p>
      <p className="tp-figure text-3xl font-semibold">{rp(perPax)}</p>
      <p className="mt-1 text-sm opacity-80">Total {plan.pax} pax: <b>{rp(option.total)}</b></p>
    </div>
    <div className="flex flex-1 flex-col p-4 sm:p-5">
      <h4 className="text-xs font-bold uppercase tracking-wide text-primary">Ringkasan fasilitas</h4>
      <ul className="mt-3 space-y-2 text-sm leading-5">
        {summary.map((item) => <li key={item} className="flex min-w-0 gap-2"><CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" /><span className="min-w-0">{item}</span></li>)}
      </ul>
      <p className="mt-3 text-xs font-medium leading-5 text-primary">Bonus: website dokumentasi & live report hari yang sama.</p>
      <details className="mt-4 border-t border-border pt-3">
        <summary className="cursor-pointer text-sm font-bold text-foreground">Lihat fasilitas lengkap & bonus</summary>
        <h4 className="mt-4 text-xs font-bold uppercase tracking-wide text-primary">Sudah termasuk</h4>
        <ul className="mt-3 space-y-2 text-sm leading-5">
          {option.facilities.map((f, i) => <li key={i} className="flex min-w-0 gap-2"><CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" /><span className="min-w-0 break-words">{f}</span></li>)}
        </ul>
        {plan.bonus?.length ? <div className="mt-5 border-t border-border pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wide text-primary">Bonus Nempo</h4>
          <ul className="mt-3 space-y-2 text-sm">{plan.bonus.map((b) => <li key={b.id} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" /><span>{b.title}</span></li>)}</ul>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">Lingkup hasil dan jadwal terbit dikonfirmasi sebelum hari-H; bonus tidak menggantikan layanan foto / video yang tercantum dalam paket.</p>
        </div> : null}
      </details>
      <p className="mt-auto pt-4 text-xs leading-5 text-muted-foreground">Perkiraan untuk {plan.pax} peserta. Harga final menunggu konfirmasi vendor dan lingkup acara.</p>
    </div>
  </article>;
}

function PaymentSection({ plan }: { plan: TravelPlan }) {
  const terms = plan.payment;
  if (!terms) return null;
  const rows = plan.packages.map(pkg => ({ pkg, pay: packagePayment(plan, pkg) }));
  return <section className="tp-section" aria-labelledby="travel-payment" data-no-deer>
    <SectionHead no="04" id="travel-payment" eyebrow="Pembayaran" title="Rundown resmi turun setelah DP diterima" desc={terms.rundownNote} />
    <div className="tp-grid mt-8 sm:grid-cols-3" data-no-deer>
      <PayCard icon={Wallet} title={`DP ${terms.dpPercent}%`} text="Dibayar satu kali setelah salah satu paket di atas disetujui. Besarannya mengikuti total paket yang dipilih." />
      <PayCard icon={CalendarClock} title={`Pelunasan ${terms.balanceDue}`} text="Sisa pembayaran dibayar sekali, sebelum rombongan berangkat." />
      <PayCard icon={ScrollText} title="Rundown acara" text="Jam kegiatan, susunan acara, nama vendor, dan kontak lapangan menyusul begitu DP masuk." />
    </div>
    <div className="mt-6 hidden overflow-x-auto rounded-xl border border-border sm:block">
      <table className="tp-table w-full min-w-[560px] text-sm">
        <thead><tr><th className="p-3">Paket</th><th className="p-3 text-right">Total {plan.pax} pax</th><th className="p-3 text-right">DP {terms.dpPercent}%</th><th className="p-3 text-right">Pelunasan ({terms.balanceDue})</th></tr></thead>
        <tbody>{rows.map(({ pkg, pay }) => <tr key={pkg.id} className="border-t border-border">
          <td className="p-3"><p className="font-medium">{pkg.name}</p><p className="text-xs text-muted-foreground">≈ {rp(pay.dpPerPax)} DP per peserta</p></td>
          <td className="p-3 text-right">{rp(pay.total)}</td>
          <td className="p-3 text-right font-semibold text-primary">{rp(pay.dp)}</td>
          <td className="p-3 text-right">{rp(pay.balance)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <ul className="mt-5 grid gap-3 sm:hidden">{rows.map(({ pkg, pay }) => <li key={pkg.id} className="rounded-lg border border-border bg-card p-4">
      <p className="font-bold">{pkg.name}</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">Total {plan.pax} pax: {rp(pay.total)}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-wide text-primary">DP {terms.dpPercent}%</p><p className="text-lg font-semibold leading-tight">{rp(pay.dp)}</p></div>
        <div className="text-right"><p className="text-xs leading-5 text-muted-foreground">Pelunasan<br />{terms.balanceDue}</p><p className="mt-0.5 font-semibold">{rp(pay.balance)}</p></div>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">≈ {rp(pay.dpPerPax)} DP per peserta</p>
    </li>)}</ul>
    <p className="mt-3 text-xs leading-5 text-muted-foreground">DP dihitung dari total perkiraan tiap paket di halaman ini. Bila paket diubah, DP dan pelunasan dihitung ulang. Pembayaran dan konfirmasi paket dilakukan lewat kontak resmi Nempo.</p>
  </section>;
}

function PayCard({ icon: Icon, title, text }: { icon: typeof Bus; title: string; text: string }) {
  return <article className="tp-cell">
    <span className="tp-icon grid size-10 place-items-center rounded-full"><Icon className="size-[18px]" strokeWidth={1.5} /></span>
    <div className="mt-5"><p className="font-semibold tracking-tight">{title}</p><p className="mt-1.5 text-sm leading-6 text-muted-foreground">{text}</p></div>
  </article>;
}

const BONUS_ICONS: Record<string, typeof Bus> = { "dokumentasi-digital": Link2, "live-report": Clapperboard };
const BENEFIT_ICONS: Record<string, typeof Bus> = { "website-acara": PanelsTopLeft, "konsep-perusahaan": Palette, "rekap-acara": FileCheck2 };
const AGENDA_ICONS: Record<string, typeof Bus> = { "awarding": Award, "talent-show": MicVocal, "workshop-budaya": Palette, "refleksi-tim": MessagesSquare };
const ENTERTAINMENT_ICONS: Record<string, typeof Bus> = { "bajidoran": Drum, "akustik": Guitar, "full-band": Music2, "dangdut": MicVocal };

function Info({ icon: Icon, title, text }: { icon: typeof Bus; title: string; text: string }) {
  return <article className="tp-cell"><h4 className="tp-meta flex items-center gap-2"><Icon className="size-3.5" />{title}</h4><p className="mt-3 text-sm leading-6">{text}</p></article>;
}
