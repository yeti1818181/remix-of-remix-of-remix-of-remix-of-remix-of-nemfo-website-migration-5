import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Clapperboard, Compass, Link2, MapPinned, MessageCircle, Plus, Route, Users } from "lucide-react";
import landscapeUrl from "@/assets/tour-travel-landscape.webp";
import friendsUrl from "@/assets/tour-friends.webp";
import coastUrl from "@/assets/tour-coast.webp";
import jeepSunriseUrl from "@/assets/jeep-sunrise-guntur.webp";
import jeepLavaUrl from "@/assets/jeep-guntur-lava.webp";
import jeepPinesUrl from "@/assets/jeep-hutan-pinus.webp";
import jeepCurugUrl from "@/assets/jeep-curug.webp";
import jeepSituUrl from "@/assets/jeep-situ.webp";
import jeepCikurayUrl from "@/assets/jeep-cikuray.webp";
import jeepConvoyUrl from "@/assets/jeep-convoy.webp";
import { Link } from "@/lib/wouter";
import { ClipboardList, Lock } from "lucide-react";
import { Burst, Reveal, Ring, SectionHead, StickerIcon, eoIconCss, hand } from "@/components/eo-style";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { jeepGarut, jeepSellPrice, formatRupiah, jeepBookingEstimate, jeepBookingWaUrl, jeepTripFromSlug } from "@/data/jeep-garut";
import { NEMPO_CONSULT_URL } from "@/lib/contact";
import { tourTravel, travelEditorial as content, tourTravelConsultUrl } from "@/data/tour-travel";

const icons = [Compass, Users, MapPinned, Route];
const colors = ["#6366F1", "#0EA5E9", "#DB2777", "#14B8A6"];
const stepIcons = [MessageCircle, ClipboardList, Route, Clapperboard];
const promises = [{ icon: Route, title: "Trip sesuai kamu", note: "Rute fleksibel" }, { icon: Users, title: "Seru bareng tim", note: "Keluarga & gathering" }, { icon: Clapperboard, title: "Cerita ikut pulang", note: "Bonus dokumentasi" }];
const marqueeItems = ["Wisata Jeep Garut", "Outing Kantor", "Family Trip", "Gathering Komunitas", "Study Tour", "Garut • Jawa Barat"];
const photos = [landscapeUrl, coastUrl, friendsUrl];
const tripPhotos = [jeepSunriseUrl, jeepLavaUrl, jeepPinesUrl, jeepCurugUrl, jeepSituUrl, jeepCikurayUrl];
const bonusIcons: Record<string, typeof Compass> = { "dokumentasi-digital": Link2, "live-report": Clapperboard };
const inputClass = "min-h-12 min-w-0 w-full rounded-md border border-input bg-background px-3 text-base text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

export default function TourTravelPage() {
  const [service, setService] = useState(tourTravel.services[0]?.title ?? "");
  const [destination, setDestination] = useState("");
  const [participants, setParticipants] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [bName, setBName] = useState("");
  const [bTrip, setBTrip] = useState(jeepGarut.trips.find(t => t.recommended)?.name ?? jeepGarut.trips[0]?.name ?? "");
  const [bDate, setBDate] = useState("");
  const [bPeople, setBPeople] = useState("3");
  const [bAddons, setBAddons] = useState<string[]>([]);
  const [bNotes, setBNotes] = useState("");
  const bTotal = jeepBookingEstimate({ trip: bTrip, people: Number(bPeople), addons: bAddons });
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  const consult = (title: string) => { setService(title); scrollTo("travel-konsultasi"); };
  const toggleAddon = (name: string) => setBAddons(prev => prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]);
  const bookTrip = (name: string) => { setBTrip(name); scrollTo("booking-jeep"); window.setTimeout(() => document.getElementById("jeep-name")?.focus({ preventScroll: true }), 500); };

  // Datang dari kartu jeep di Beranda (`?rute=…`): pilih rutenya dan buka formulir booking.
  useEffect(() => {
    const picked = jeepTripFromSlug(new URLSearchParams(window.location.search).get("rute"));
    if (!picked) return;
    setBTrip(picked);
    const timer = window.setTimeout(() => document.getElementById("booking-jeep")?.scrollIntoView({ behavior: "instant", block: "start" }), 350);
    return () => window.clearTimeout(timer);
  }, []);

  return <Layout>
    <main className="travel-page travel-public bg-background text-foreground">
      <style>{eoIconCss}</style>
      <section className="relative isolate overflow-hidden bg-brand px-6 pb-20 pt-14 text-primary-foreground sm:pt-20" data-no-deer>
        <img src={landscapeUrl} alt="Lanskap perkebunan teh dan pegunungan Jawa Barat" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-25 mix-blend-luminosity" fetchPriority="high" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary-foreground/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-primary-foreground/20 blur-3xl" />
        <Burst className="wed-float pointer-events-none absolute left-[7%] top-16 h-8 w-8 text-primary-foreground/50" />
        <Burst className="wed-float-slow pointer-events-none absolute right-[9%] top-24 h-10 w-10 text-primary-foreground/30" />
        <Ring className="wed-wiggle pointer-events-none absolute left-[15%] bottom-24 h-6 w-6 text-brand-sky/70" />
        <div className="mx-auto max-w-5xl text-center">
          <p className={`${hand} eo-hero text-2xl text-brand-sky sm:text-3xl`}>mau jalan-jalan bareng?</p>
          <h1 className="eo-hero mt-3 text-[38px] font-extrabold leading-[1.08] tracking-tight sm:text-6xl" style={{ animationDelay: "80ms" }}>Nempo<span className="mt-1 block text-brand-sky">{tourTravel.title}</span></h1>
          <p className="eo-hero mx-auto mt-6 max-w-xl text-sm leading-relaxed text-primary-foreground/85 sm:text-base" style={{ animationDelay: "160ms" }}>{content.heroDescription}</p>
          <div className="eo-hero mt-8 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: "240ms" }}>
            <Button size="lg" className="wed-sticker eo-btn-shine rounded-full bg-card px-7 text-brand hover:bg-card/90" onClick={() => consult(service)}>{content.heroButton}<ArrowUpRight /></Button>
            <Button size="lg" className="wed-sticker eo-btn-shine rounded-full bg-primary px-7 text-primary-foreground hover:bg-primary/90" onClick={() => scrollTo("booking-jeep")}><MessageCircle />Booking Wisata Jeep<ArrowRight /></Button>
            <Button size="lg" variant="outline" className="rounded-full border-primary-foreground/40 bg-primary-foreground/10 px-7 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground" onClick={() => scrollTo("travel-jeep")}>Lihat Wisata Jeep<ArrowDown /></Button>
          </div>
          <div className="eo-hero mt-8 flex flex-wrap items-center justify-center gap-2" style={{ animationDelay: "320ms" }}>
            {["Rute fleksibel", "Keluarga & rombongan", "Konsultasi langsung"].map((label, i) => <span key={label} className="wed-sticker inline-flex items-center gap-1.5 rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-4 py-1.5 text-xs font-semibold backdrop-blur"><Burst className={`h-3 w-3 ${i === 1 ? "text-brand-sky" : "text-primary-foreground/60"}`} />{label}</span>)}
          </div>
        </div>
        <svg className="absolute bottom-0 left-0 w-full text-brand-sky" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden><path d="M0,32 C240,60 480,4 720,28 C960,52 1200,8 1440,32 L1440,60 L0,60 Z" fill="currentColor" /></svg>
      </section>

      <div className="overflow-hidden bg-brand-sky py-3 text-brand" aria-hidden>
        <div className="wed-marquee flex w-max items-center gap-8">
          {[...marqueeItems, ...marqueeItems].map((item, i) => <span key={i} className="flex items-center gap-8 text-sm font-semibold tracking-wide">{item}<Burst className="h-3.5 w-3.5" /></span>)}
        </div>
      </div>

      <section className="mx-auto max-w-5xl px-6 pt-10" data-no-deer>
        <Reveal><div className="grid grid-cols-3 divide-x divide-border rounded-3xl border-2 border-dashed border-brand/25 bg-card py-5 shadow-xl shadow-brand-navy/10">
          {promises.map(item => <div key={item.title} className="flex flex-col items-center px-1 text-center"><item.icon className="size-5 text-brand" strokeWidth={2} /><p className="mt-1.5 text-xs font-extrabold text-brand-navy sm:text-sm">{item.title}</p><p className="mt-0.5 text-[11px] leading-tight text-muted-foreground sm:text-xs">{item.note}</p></div>)}
        </div></Reveal>
      </section>

      <section id="travel-jeep" className="travel-public-section mx-auto max-w-6xl scroll-mt-24 px-5 sm:px-8" data-no-deer>
        <SectionHead eyebrow={jeepGarut.label} title={jeepGarut.title} note="siap offroad?" />
        <p className="mx-auto -mt-3 max-w-2xl text-center text-sm leading-6 text-muted-foreground">{jeepGarut.description}</p>
        <div className="mt-5 flex flex-col items-center gap-2 text-center">
          <Button size="lg" className="wed-sticker eo-btn-shine rounded-full bg-primary px-7 text-primary-foreground hover:bg-primary/90" onClick={() => scrollTo("booking-jeep")}><MessageCircle />Booking Wisata Jeep<ArrowRight /></Button>
          <p className="text-xs text-muted-foreground">Isi nama, rute, tanggal, dan jumlah peserta — pesanannya masuk ke WhatsApp NEMPO.</p>
        </div>
        <Reveal delay={80}><div className="relative mt-6 overflow-hidden rounded-3xl border-2 border-dashed border-border">
          <img src={jeepConvoyUrl} alt="Konvoi jeep wisata di jalur pegunungan" className="h-40 w-full object-cover sm:h-60" loading="lazy" width={1200} height={540} />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-navy/80 via-brand-navy/40 to-transparent" />
          <div className="absolute inset-y-0 left-0 flex max-w-sm flex-col justify-center gap-2 p-5 sm:max-w-md sm:p-8">
            <p className={`${hand} text-lg text-brand-sky sm:text-2xl`}>satu jeep, tiga orang, satu cerita</p>
            <p className="text-xs font-semibold leading-5 text-primary-foreground/90 sm:text-sm">{jeepGarut.minimum}</p>
          </div>
        </div></Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {jeepGarut.trips.map((trip, i) => <Reveal key={trip.name} delay={i * 60} className="h-full"><article className="wed-card-pop group flex h-full flex-col overflow-hidden rounded-3xl border-2 border-dashed border-border bg-card hover:border-brand/40">
            <div className="relative aspect-[16/10] overflow-hidden">
              <img src={tripPhotos[i] ?? landscapeUrl} alt={trip.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" loading="lazy" width={720} height={540} />
              <span className="absolute left-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-bold text-brand-navy">0{i + 1} · {trip.hours} jam</span>
              {trip.recommended && <span className="absolute right-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">Rekomendasi</span>}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-lg font-semibold">{trip.name}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{trip.description}</p>
              <p className="mt-4 text-xl font-bold text-primary">{formatRupiah(jeepSellPrice(trip.vendor))}<span className="text-sm font-medium text-muted-foreground">/orang</span></p>
              <Button className="mt-4 w-full rounded-full" onClick={() => bookTrip(trip.name)}><MessageCircle />Booking rute ini<ArrowRight /></Button>
            </div>
          </article></Reveal>)}
        </div>
        <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">{content.photoNote}</p>
        <div className="mt-6 grid gap-6 rounded-3xl border-2 border-dashed border-border bg-card p-5 md:grid-cols-[1fr_1.4fr]">
          <div>
            <h3 className="font-semibold">Sudah termasuk</h3>
            <ul className="mt-3 space-y-2 text-sm">{jeepGarut.facilities.map(f => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{f}</li>)}</ul>
            <p className="mt-4 text-xs font-semibold text-primary">{jeepGarut.minimum}</p>
          </div>
          <div>
            <h3 className="font-semibold">{jeepGarut.addonsTitle}</h3>
            <ul className="mt-3 divide-y divide-border text-sm">{jeepGarut.addons.map(a => <li key={a.name} className="py-2"><span className="min-w-0">{a.name} <span className="text-xs text-muted-foreground">· {a.note}</span></span></li>)}</ul>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">Pilih tambahannya di formulir booking di bawah — totalnya ikut berubah.</p>
          </div>
        </div>
        <form id="booking-jeep" aria-label="Booking Wisata Jeep" className="mt-6 scroll-mt-24 rounded-3xl border-2 border-dashed border-primary/40 bg-card p-5 sm:p-6" data-no-deer onSubmit={event => { event.preventDefault(); window.open(jeepBookingWaUrl({ name: bName, trip: bTrip, date: bDate, people: Number(bPeople), addons: bAddons, notes: bNotes }, NEMPO_CONSULT_URL), "_blank", "noopener,noreferrer"); }}>
          <h3 className="text-xl font-bold text-brand-navy">Booking Wisata Jeep</h3>
          <p className="mt-1 text-sm text-muted-foreground">Isi formulir, lalu pesanan terkirim ke WhatsApp NEMPO untuk konfirmasi jadwal.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="min-w-0"><label htmlFor="jeep-name" className="mb-2 block text-sm font-semibold">Nama pemesan</label><input id="jeep-name" required maxLength={80} className={inputClass} placeholder="Nama kamu" value={bName} onChange={e => setBName(e.target.value)} /></div>
            <div className="min-w-0"><label htmlFor="jeep-trip" className="mb-2 block text-sm font-semibold">Rute</label><select id="jeep-trip" className={inputClass} value={bTrip} onChange={e => setBTrip(e.target.value)}>{jeepGarut.trips.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}</select></div>
            <div className="min-w-0"><label htmlFor="jeep-date" className="mb-2 block text-sm font-semibold">Tanggal</label><input id="jeep-date" type="date" required className={inputClass} value={bDate} onChange={e => setBDate(e.target.value)} /></div>
            <div className="min-w-0"><label htmlFor="jeep-people" className="mb-2 block text-sm font-semibold">Jumlah peserta</label><input id="jeep-people" type="number" min={3} max={500} required className={inputClass} value={bPeople} onChange={e => setBPeople(e.target.value)} /></div>
          </div>
          <fieldset className="mt-4"><legend className="mb-1 text-sm font-semibold">Tambahan (opsional)</legend>
            <p className="mb-2 text-xs leading-5 text-muted-foreground">Ketuk untuk memilih — boleh lebih dari satu, boleh tidak sama sekali.</p>
            <div className="grid gap-2 sm:grid-cols-2">{jeepGarut.addons.map(a => { const on = bAddons.includes(a.name); return <button type="button" key={a.name} aria-pressed={on} onClick={() => toggleAddon(a.name)} className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition ${on ? "border-primary bg-primary/10" : "border-border bg-background hover:border-brand/40"}`}><span className={`grid size-5 shrink-0 place-items-center rounded-full border ${on ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}>{on ? <Check className="size-3" strokeWidth={3} /> : <Plus className="size-3" strokeWidth={2.5} />}</span><span className="min-w-0 flex-1"><span className="block font-semibold">{a.name}</span><span className="block text-[11px] leading-4 text-muted-foreground">{a.note}</span></span></button>; })}</div>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span>{bAddons.length ? `${bAddons.length} tambahan dipilih` : "Belum ada tambahan dipilih"}</span>{bAddons.length > 0 && <button type="button" className="font-semibold text-primary underline-offset-2 hover:underline" onClick={() => setBAddons([])}>Hapus semua</button>}</p>
          </fieldset>
          <div className="mt-4"><label htmlFor="jeep-notes" className="mb-2 block text-sm font-semibold">Catatan (opsional)</label><textarea id="jeep-notes" rows={2} maxLength={1000} className="w-full rounded-md border border-input bg-background p-3 text-base text-foreground" placeholder="Titik jemput, jam, kebutuhan khusus…" value={bNotes} onChange={e => setBNotes(e.target.value)} /></div>
          <div className="mt-5 grid gap-3 sm:flex sm:items-center sm:justify-between">
            <p className="text-sm">Perkiraan total: <span className="text-lg font-bold text-primary">{formatRupiah(bTotal)}</span></p>
            <Button type="submit" size="lg"><MessageCircle />Booking via WhatsApp<ArrowRight /></Button>
          </div>
        </form>
      </section>

      <section id="travel-inspirasi" className="mx-auto max-w-5xl scroll-mt-24 px-6 py-12" data-no-deer>
        <Reveal><SectionHead eyebrow={content.inspirationLabel} title={content.inspirationTitle} note="pilih ceritamu" /></Reveal>
        <div className="grid gap-3 md:grid-cols-3 md:gap-4">
          {content.inspirations.map((item, index) => <Reveal key={index} delay={index * 60} className="h-full"><article className="wed-card-pop flex h-full flex-col overflow-hidden rounded-3xl border-2 border-dashed border-border bg-card hover:border-brand/40 min-[420px]:flex-row md:flex-col">
            <div className="relative m-2 aspect-[16/9] overflow-hidden rounded-2xl min-[420px]:aspect-auto min-[420px]:w-[36%] min-[420px]:self-stretch md:aspect-[4/3] md:w-auto">
              <img src={photos[index] ?? landscapeUrl} alt={item.title} className="h-full w-full object-cover" loading="lazy" width={1000} height={667} />
              <span className="absolute bottom-2 left-2 rounded-full bg-card px-2 py-0.5 text-[10px] font-bold text-brand md:bottom-3 md:left-3 md:px-3 md:py-1 md:text-xs">{item.tag}</span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col px-4 pb-4 pt-2 min-[420px]:px-3 min-[420px]:pb-3 min-[420px]:pt-1.5 md:px-5 md:pb-5 md:pt-2">
              <h3 className="text-base font-extrabold leading-snug text-brand-navy min-[420px]:text-sm md:text-lg">{item.title}</h3>
              <p className="mt-1 text-sm font-semibold text-brand min-[420px]:mt-0.5 min-[420px]:text-xs md:mt-1 md:text-sm">{item.subtitle}</p>
              <p className="mb-4 mt-2 text-sm leading-6 text-muted-foreground min-[420px]:mb-3 min-[420px]:mt-1.5 min-[420px]:text-xs min-[420px]:leading-5 md:mb-5 md:mt-2 md:text-sm md:leading-6">{item.description}</p>
              <Button className="mt-auto min-h-10 w-full rounded-full px-3 text-xs md:min-h-11 md:px-4 md:text-sm" onClick={() => { setDestination(item.destination); consult(index === 2 ? tourTravel.services[1]?.title ?? service : service); }}>Rencanakan trip ini<ArrowUpRight /></Button>
            </div>
          </article></Reveal>)}
        </div>
        <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">{content.photoNote}</p>
      </section>

      <section className="bg-brand-sky/60 px-6 py-12" data-no-deer>
        <div className="mx-auto max-w-5xl">
          <Reveal><SectionHead eyebrow={content.serviceLabel} title={tourTravel.servicesTitle} note="semua bisa diatur" /></Reveal>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {tourTravel.services.map((item, index) => { const Icon = icons[index] ?? Compass; return <Reveal key={index} delay={index * 60} className="h-full"><article className="wed-card-pop flex h-full flex-col items-center rounded-3xl border-2 border-dashed border-border bg-card p-4 text-center hover:border-brand/40 sm:p-5">
              <StickerIcon icon={Icon} color={colors[index] ?? "#6366F1"} delay={index} className="mb-3" />
              <h3 className="text-[13px] font-bold leading-snug text-brand-navy sm:text-sm">{item.title}</h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground sm:text-xs">{item.description}</p>
              <button type="button" className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-bold text-brand" onClick={() => consult(item.title)}>Tanya perjalanan<ArrowRight className="size-3.5" /></button>
            </article></Reveal>; })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12" data-no-deer>
        <Reveal><SectionHead eyebrow="Dari ide jadi perjalanan" title={content.planningTitle} note="santai, kami temani" /></Reveal>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {content.steps.map((step, index) => <Reveal key={index} delay={index * 60} className="h-full"><div className="wed-card-pop flex h-full items-start gap-3 rounded-3xl border-2 border-dashed border-border bg-card p-4 hover:border-brand/40">
            <StickerIcon icon={stepIcons[index] ?? MessageCircle} color={colors[index] ?? "#6366F1"} size="sm" delay={index} />
            <div className="min-w-0"><p className="text-[11px] font-bold text-brand">Langkah {index + 1}</p><h3 className="text-sm font-bold text-brand-navy">{step.title}</h3><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{step.description}</p></div>
          </div></Reveal>)}
        </div>
      </section>

      <section className="travel-public-bonus" data-no-deer>
        <div className="travel-public-section mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHead eyebrow={content.bonusLabel} title={content.bonusTitle} note="gratis buat kamu" />
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{content.bonusDescription}</p>
        <div className="travel-bonus-panel mt-8 grid gap-8 md:grid-cols-2" data-no-deer>
          {content.bonus.map((item) => { const Icon = bonusIcons[item.id] ?? Link2; return <article key={item.id} className="flex gap-4">
            <span className="travel-bonus-icon grid size-11 shrink-0 place-items-center rounded-xl"><Icon className="size-5" strokeWidth={1.75} /></span>
            <div>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{item.description}</p>
              <p className="travel-bonus-note mt-3 text-xs leading-5">{item.detail}</p>
            </div>
          </article>; })}
        </div>
        </div>
      </section>

      <section id="travel-konsultasi" className="travel-consult-band scroll-mt-24 border-b border-border bg-secondary text-secondary-foreground" data-no-deer>
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8 sm:py-14 md:grid-cols-2">
          <div>
            <p className="text-xs font-bold tracking-wide text-primary">{content.formLabel}</p>
            <h2 className="mt-4 text-3xl font-bold">{tourTravel.consultationTitle}</h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">{tourTravel.consultationDescription}</p>
            <img src={friendsUrl} alt="Teman berjalan bersama di jalur pegunungan" width={1000} height={667} loading="lazy" className="mt-6 hidden aspect-[3/2] w-full rounded-lg object-cover md:block" />
            <p className="mt-5 flex items-center gap-2 text-sm font-medium text-primary"><MessageCircle className="size-4 shrink-0" />{content.formNote}</p>
          </div>
          <form className="travel-consult-form min-w-0 space-y-4" onSubmit={event => { event.preventDefault(); window.open(tourTravelConsultUrl(service, destination, participants, date, notes), "_blank", "noopener,noreferrer"); }}>
            <div><label htmlFor="travel-service" className="mb-2 block text-sm font-semibold">Jenis perjalanan</label><select id="travel-service" className={inputClass} value={service} onChange={event => setService(event.target.value)}>{tourTravel.services.map((item, index) => <option key={index}>{item.title}</option>)}</select></div>
            <div><label htmlFor="travel-destination" className="mb-2 block text-sm font-semibold">Tujuan perjalanan</label><input id="travel-destination" className={inputClass} placeholder="Tujuan pilihanmu atau masih ingin diskusi" value={destination} maxLength={150} onChange={event => setDestination(event.target.value)} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="min-w-0"><label htmlFor="travel-participants" className="mb-2 block text-sm font-semibold">Perkiraan peserta</label><input id="travel-participants" className={inputClass} placeholder="Contoh: 20 orang" value={participants} maxLength={80} onChange={event => setParticipants(event.target.value)} /></div>
              <div className="min-w-0"><label htmlFor="travel-date" className="mb-2 block text-sm font-semibold">Rencana tanggal (opsional)</label><input id="travel-date" type="date" className={inputClass} value={date} onChange={event => setDate(event.target.value)} /></div>
            </div>
            <div><label htmlFor="travel-notes" className="mb-2 block text-sm font-semibold">Catatan (opsional)</label><textarea id="travel-notes" className="w-full rounded-md border border-input bg-background p-3 text-base text-foreground focus-visible:outline-primary" placeholder="Kebutuhan kegiatan, titik berangkat, atau anggaran…" rows={3} maxLength={2000} value={notes} onChange={event => setNotes(event.target.value)} /></div>
            <Button type="submit" size="lg" className="w-full"><MessageCircle />{tourTravel.button}<ArrowRight /></Button>
            <p className="text-xs leading-5 text-muted-foreground">{tourTravel.note}</p>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="travel-client-entry flex flex-col gap-5 border-y border-border py-7 sm:flex-row sm:items-center sm:justify-between" data-no-deer>
          <div><p className="flex items-center gap-2 text-xs font-bold tracking-wide text-primary"><Lock className="size-4" />KHUSUS KLIEN</p><h2 className="mt-2 text-2xl font-bold">Rencana & harga perjalanan Anda</h2><p className="mt-1 text-sm text-muted-foreground">Sudah berkonsultasi? Buka proposal dengan kode akses dari tim Nempo.</p></div>
          <Button asChild size="lg"><Link href="/tour-travel/klien">Masukkan kode akses<ArrowRight /></Link></Button>
        </div>
      </section>

      <section className="travel-faq mx-auto grid max-w-6xl gap-6 px-5 pb-14 sm:px-8 md:grid-cols-[1fr_1.3fr]" data-no-deer>
        <div><p className="text-xs font-bold tracking-wide text-primary">TANYA JAWAB</p><h2 className="mt-3 text-3xl font-bold leading-tight">{content.faqTitle}</h2></div>
        <Accordion type="single" collapsible>{content.faqs.map((item, index) => <AccordionItem key={index} value={`faq-${index}`} className="border-border"><AccordionTrigger className="text-left text-base font-semibold">{item.question}</AccordionTrigger><AccordionContent className="text-sm leading-7 text-muted-foreground">{item.answer}</AccordionContent></AccordionItem>)}</Accordion>
      </section>
    </main>
  </Layout>;
}
