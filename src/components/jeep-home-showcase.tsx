import { ArrowRight, CarFront, ChevronRight, Clock } from "lucide-react";
import { DeerMascot } from "@/components/deer-mascot";
import { Link } from "@/lib/wouter";
import { jeepGarut, jeepSellPrice, jeepTripSlug, formatRupiah } from "@/data/jeep-garut";
import sunrise from "@/assets/home-thumbs/jeep-sunrise-guntur.webp";
import lava from "@/assets/home-thumbs/jeep-guntur-lava.webp";
import pines from "@/assets/home-thumbs/jeep-hutan-pinus.webp";
import curug from "@/assets/home-thumbs/jeep-curug.webp";
import situ from "@/assets/home-thumbs/jeep-situ.webp";
import cikuray from "@/assets/home-thumbs/jeep-cikuray.webp";

const FOTO = [sunrise, lava, pines, curug, situ, cikuray];

/**
 * Cuplikan Wisata Jeep di beranda: deretan kartu rute yang bisa digeser.
 * Tiap kartu membuka Tour and Travel dengan rute itu sudah terpilih di formulir booking.
 */
export function JeepHomeShowcase() {
  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <CarFront className="h-5 w-5" strokeWidth={1.75} />
          <DeerMascot pose="intip" className="pointer-events-none absolute left-1/2 top-[-13px] z-20 h-[22px] w-8 -translate-x-1/2" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-black leading-tight text-foreground">Wisata Jeep Garut</h2>
          <p className="mt-0.5 truncate text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Offroad seru, {jeepGarut.minimum}</p>
        </div>
        <Link href="/tour-travel" className="flex shrink-0 items-center gap-0.5 text-xs font-bold text-primary hover:underline">
          Semua <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
        {jeepGarut.trips.map((trip, i) => (
          <Link
            key={trip.name}
            href={`/tour-travel?rute=${jeepTripSlug(trip.name)}`}
            aria-label={`Booking ${trip.name}, ${formatRupiah(jeepSellPrice(trip.vendor))} per orang`}
            className="group flex w-[164px] shrink-0 flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-md lg:w-auto"
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <img
                src={FOTO[i]}
                alt={`Jeep wisata rute ${trip.name}`}
                width={400}
                height={300}
                loading="lazy"
                decoding="async"
                className="h-full w-full bg-slate-200 object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-[#082f4a]/85 px-2 py-[3px] text-[9.5px] font-bold text-white shadow-sm lg:text-[9.5px]">
                <Clock className="h-2.5 w-2.5" />
                {trip.hours} jam
              </span>
              {trip.recommended && (
                <span className="absolute right-1.5 top-1.5 rounded-full bg-amber-400 px-2 py-[3px] text-[9.5px] font-black text-[#082f4a] shadow-sm lg:text-[9.5px]">
                  Rekomendasi
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-3">
              <h3 className="line-clamp-2 min-h-[2.4em] text-[13px] font-extrabold leading-[1.2] text-foreground">{trip.name}</h3>
              <p className="mt-1.5 text-[15px] font-black text-primary">
                {formatRupiah(jeepSellPrice(trip.vendor))}
                <span className="text-[10px] font-medium text-muted-foreground">/orang</span>
              </p>
              <span className="mt-2.5 inline-flex items-center justify-center gap-1 rounded-full bg-primary px-2 py-2 text-[11px] font-bold text-primary-foreground transition-colors group-hover:bg-primary/90">
                Booking <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
