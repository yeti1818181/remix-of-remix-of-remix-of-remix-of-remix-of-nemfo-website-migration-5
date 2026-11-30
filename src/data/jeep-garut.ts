/** Wisata Jeep Garut — harga modal vendor; harga jual = modal + markup Nempo. */
export const JEEP_MARKUP = 0.2;

/** Naikkan harga modal dengan markup, dibulatkan ke atas ke kelipatan Rp 5.000. */
export function jeepSellPrice(vendorPrice: number, markup = JEEP_MARKUP) {
  return Math.ceil((vendorPrice * (1 + markup)) / 5000) * 5000;
}

export const formatRupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");

export const jeepGarut = {
  label: "WISATA JEEP GARUT",
  title: "Offroad jeep, pilih trek favoritmu",
  description: "Enam rute jeep di sekitar Garut, dari sunrise Gunung Guntur sampai trek ekstrem Gunung Cikuray. Satu jeep minimal 3 orang.",
  trips: [
    { name: "Sunrise Gunung Guntur", hours: 2, vendor: 170000, description: "Berangkat jam 5 pagi, menunggu sunrise di spot foto pertama Gunung Guntur, lalu keliling trek batu." },
    { name: "Gunung Guntur", hours: 2, vendor: 150000, recommended: true, description: "Fun offroad di lava Gunung Guntur dengan trek bebatuan dan spot foto yang cantik." },
    { name: "Hutan Pinus Cirorek", hours: 3, vendor: 185000, description: "Trek batu menembus hutan pinus Cirorek, udara sejuk dan banyak spot foto." },
    { name: "Curug Cihanyawar", hours: 3, vendor: 190000, description: "Pemandangan kebun teh dan curug, dengan tempat istirahat seperti camp di pinggir sungai." },
    { name: "Situ Cibeureum", hours: 4, vendor: 250000, description: "Danau jernih di ketinggian 2.124 mdpl yang dikelilingi hutan pinus rimbun." },
    { name: "Gunung Cikuray", hours: 4, vendor: 250000, description: "Trek lumayan ekstrem: batu, lumpur, kebun teh, Bukit Teletubbies, kebun jeruk, plus Curug Cihanyawar." },
  ],
  facilities: ["Armada + BBM", "Tiket masuk wisata", "Safety helmet", "Asuransi", "Free video sinematik (lebih dari 5 jeep)"],
  addonsTitle: "Tambahan (opsional)",
  addons: [
    { name: "Snack", note: "minimal 15 orang", vendor: 15000, perPerson: true },
    { name: "Makan", note: "harga mulai dari", vendor: 30000, perPerson: true },
    { name: "Fun game", note: "minimal 15 orang", vendor: 35000, perPerson: true },
    { name: "Fotografer", note: "all in + editing", vendor: 600000, perPerson: false },
    { name: "Fotografer + drone", note: "all in + editing", vendor: 1200000, perPerson: false },
    { name: "Foto + video sinematik", note: "pakai iPhone", vendor: 300000, perPerson: false },
  ],
  minimum: "1 jeep minimal 3 orang",
};

export type JeepBooking = { name: string; trip: string; date: string; people: number; addons: string[]; notes: string };

/** Perkiraan total: harga rute × peserta + tambahan per orang × peserta + tambahan flat. */
export function jeepBookingEstimate(b: Pick<JeepBooking, "trip" | "people" | "addons">) {
  const trip = jeepGarut.trips.find(t => t.name === b.trip);
  const people = Math.max(0, Math.floor(b.people) || 0);
  if (!trip || people === 0) return 0;
  let total = jeepSellPrice(trip.vendor) * people;
  for (const a of jeepGarut.addons) if (b.addons.includes(a.name)) total += jeepSellPrice(a.vendor) * (a.perPerson ? people : 1);
  return total;
}

export function jeepBookingWaUrl(b: JeepBooking, baseUrl: string) {
  const url = new URL(baseUrl);
  const total = jeepBookingEstimate(b);
  url.searchParams.set("text", [
    "Halo Nempo, saya ingin booking Wisata Jeep Garut.",
    `Nama: ${b.name.trim()}`,
    `Rute: ${b.trip}`,
    `Tanggal: ${b.date || "Fleksibel"}`,
    `Jumlah peserta: ${b.people} orang`,
    `Tambahan: ${b.addons.length ? b.addons.join(", ") : "Tidak ada"}`,
    b.notes.trim() ? `Catatan: ${b.notes.trim()}` : "",
    total ? `Perkiraan total: ${formatRupiah(total)}` : "",
    "Mohon konfirmasi ketersediaan jadwalnya.",
  ].filter(Boolean).join("\n"));
  return url.toString();
}

/** Nama rute → potongan alamat (dipakai tautan Beranda `/tour-travel?rute=…`). */
export const jeepTripSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Potongan alamat → nama rute; `null` kalau tidak dikenal. */
export function jeepTripFromSlug(slug: string | null | undefined) {
  if (!slug) return null;
  return jeepGarut.trips.find(t => jeepTripSlug(t.name) === slug.toLowerCase())?.name ?? null;
}
