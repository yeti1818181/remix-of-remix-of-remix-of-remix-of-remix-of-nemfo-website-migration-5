/** Server-only: client travel plans and their access codes. Never import from browser code. */
import { busesNeeded, type TravelPlan } from "./travel-plan-cost";

const PAX = 150;
const elnusa: TravelPlan = {
  client: "Elnusa", title: "Rapat Kerja (Raker) Garut", dates: "17–19 Desember 2026", pax: PAX,
  status: "Draf perencanaan · harga perkiraan, menunggu konfirmasi vendor",
  itinerary: [
    { day: "Kamis, 17 Des", items: ["17.00 berangkat dari Jakarta ke Garut", "Tiba & check-in Sabda Alam, istirahat"] },
    { day: "Jumat, 18 Des", items: ["Sarapan di Sabda Alam", "Rafting", "Makan siang di restoran lokal Garut", "Malam: Gala Dinner di Sabda Alam (backdrop, MC, organ tunggal & penyanyi, photobooth)"] },
    { day: "Sabtu, 19 Des", items: ["Sarapan & check-out Sabda Alam", "Offroad Curug Orok / Papandayan", "Belanja oleh-oleh Garut", "Kembali ke Jakarta"] },
  ],
  rooms: "Sabda Alam, 2 malam: 6 kamar single (1 orang/kamar) + 72 kamar sharing untuk 144 pax (2 orang/kamar) = 78 kamar",
  extraActivities: ["Berendam air panas Cipanas (malam 17 Des, dekat hotel)", "Fun games / team building sebelum gala dinner", "Mampir Situ Bagendit atau Kampung Naga bila waktu cukup"],
  souvenir: "Sentra oleh-oleh Garut: dodol, chocodot, kerupuk kulit, dan produk kulit Sukaregang dalam satu lokasi",
  costs: [
    { item: "Penginapan Sabda Alam", detail: "78 kamar × 2 malam, termasuk sarapan", qty: 156, unit: "kamar/malam", price: 1_100_000, scale: { per: "room", singles: 6, nights: 2 } },
    { item: "Rafting", detail: "Paket rafting + makan & asuransi", qty: PAX, unit: "pax", price: 225_000, scale: { per: "pax" } },
    { item: "Makan siang restoran", detail: "18 Des", qty: PAX, unit: "pax", price: 85_000, scale: { per: "pax" } },
    { item: "Gala Dinner", detail: "Menu buffet di hotel", qty: PAX, unit: "pax", price: 225_000, scale: { per: "pax" } },
    { item: "Backdrop gala dinner", detail: "Desain + cetak + pasang", qty: 1, unit: "paket", price: 4_500_000 },
    { item: "MC", detail: "Gala dinner", qty: 1, unit: "orang", price: 3_500_000 },
    { item: "Organ tunggal & penyanyi", detail: "Termasuk sound system", qty: 1, unit: "paket", price: 7_500_000 },
    { item: "Photobooth", detail: "Unlimited cetak, 3 jam", qty: 1, unit: "paket", price: 5_000_000 },
    { item: "Offroad Curug Orok / Papandayan", detail: "Jeep isi 4 orang", qty: Math.ceil(PAX / 4), unit: "jeep", price: 1_200_000, scale: { per: "group", size: 4 } },
    { item: "Tour leader & crew Nempo", detail: "3 hari", qty: 1, unit: "paket", price: 6_000_000, crew: { people: 6, days: 3, dailyRate: 250_000 } },
  ],
  feePercent: 10,
  buses: [
    { id: "bus-biasa", name: "Bus pariwisata biasa", capacity: 59, buses: busesNeeded(PAX, 59), pricePerBusPerDay: 4_500_000, days: 3 },
    { id: "bus-legrest", name: "Bus legrest", capacity: 40, buses: busesNeeded(PAX, 40), pricePerBusPerDay: 6_500_000, days: 3 },
  ],
  concepts: [
    { name: "Sunda Heritage Night", mood: "Hangat · budaya lokal", description: "Gala dinner bernuansa Priangan: dekorasi bambu dan lampu temaram, sambutan angklung, dan penampilan jaipong sebelum organ tunggal.",
      highlights: ["Welcome drink bandrek", "Tari jaipong pembuka", "Photobooth bingkai batik Garut"] },
    { name: "Energize Together", mood: "Semangat · kebersamaan tim", description: "Raker bertema energi dan kolaborasi: backdrop tagline Raker, awarding karyawan, dan games antar divisi di sela hiburan.",
      highlights: ["Awarding & doorprize", "Games antar divisi", "Photobooth GIF + cetak instan"] },
    { name: "Garden Glow Dinner", mood: "Elegan · santai di alam", description: "Makan malam semi-outdoor di area taman Sabda Alam dengan string lights, live acoustic, lalu organ tunggal & penyanyi.",
      highlights: ["Dekorasi lampu taman", "Live acoustic saat makan", "Photobooth 360°"] },
  ],
  packages: [
    { id: "hemat", name: "Paket Hemat", tagline: "Semua kebutuhan inti Raker", busId: null, extras: [],
      perks: ["Transport diatur sendiri oleh tim Elnusa", "Penginapan, rafting, offroad, gala dinner lengkap", "Tour leader Nempo selama 3 hari"] },
    { id: "nyaman", name: "Paket Nyaman", tagline: "Paling banyak dipilih rombongan kantor", busId: "bus-biasa", recommended: true,
      extras: [{ item: "Dokumentasi foto", detail: "1 fotografer, 3 hari", qty: 1, unit: "paket", price: 4_500_000 }],
      perks: ["Termasuk 3 bus pariwisata (59 kursi)", "Dokumentasi foto seluruh kegiatan", "Snack & air mineral di perjalanan"] },
    { id: "premium", name: "Paket Premium", tagline: "Perjalanan paling lega dan berkesan", busId: "bus-legrest",
      extras: [
        { item: "Dokumentasi foto & video", detail: "Fotografer + videografer, after-movie", qty: 1, unit: "paket", price: 9_000_000 },
        { item: "Kaos / merchandise Raker", detail: "Sablon logo Elnusa", qty: PAX, unit: "pcs", price: 95_000, scale: { per: "pax" } },
        { item: "Fun games & team building", detail: "Fasilitator + hadiah", qty: 1, unit: "paket", price: 6_000_000 },
      ],
      perks: ["Bus legrest 40 kursi, lebih lega", "Foto + video after-movie Raker", "Kaos Raker & sesi team building"] },
  ],
  advantages: [
    "Tim lokal Garut: paham rute, vendor, dan waktu tempuh terbaik",
    "Satu kontak untuk semua: hotel, transport, aktivitas, dan gala dinner",
    "Berpengalaman sebagai event organizer: MC, hiburan, backdrop, photobooth dari tim sendiri",
    "Estimasi harga jelas sejak awal, bisa disesuaikan dengan anggaran",
    "Tour leader mendampingi rombongan dari berangkat sampai pulang",
  ],
  bonus: [
    {
      id: "dokumentasi-digital",
      title: "Dokumentasi digital dalam satu tautan",
      description: "Semua foto dan video kegiatan dirapikan menjadi satu halaman website. Cukup bagikan tautannya, seluruh tim bisa membuka, menyimpan, dan membagikan hasilnya sendiri-sendiri tanpa menunggu file dikirim satu per satu.",
      detail: "Halaman dokumentasi dibuat khusus untuk kegiatan Anda dan bisa dibuka di ponsel maupun laptop.",
    },
    {
      id: "live-report",
      title: "Live report kegiatan, edit hari yang sama",
      description: "Tim dokumentasi Nempo meliput jalannya acara dan merilis laporan singkat di hari yang sama, jadi cerita kegiatan sudah bisa dibagikan saat suasananya masih hangat.",
      detail: "Jumlah laporan dan waktu terbitnya dikonfirmasi bersama tim sebelum hari-H.",
    },
  ],
  creativeBenefits: [
    {
      id: "website-acara", title: "Satu website, seluruh kebutuhan tim",
      description: "Agenda, titik kumpul, pembagian kelompok, kontak panitia, dan dokumentasi bisa dirangkum dalam satu tautan khusus acara.",
      detail: "Isi dan masa akses disepakati bersama. Rundown resmi dan kontak lapangan tetap diterbitkan setelah DP diterima; data pribadi tidak ditampilkan tanpa persetujuan.",
    },
    {
      id: "konsep-perusahaan", title: "Konsep yang punya karakter perusahaan",
      description: "Tema, arah desain visual, dan ide games dirancang mengikuti budaya perusahaan serta tujuan pertemuan—bukan sekadar mengganti nama di paket yang sama.",
      detail: "Kebutuhan desain, jumlah revisi, produksi dekorasi, dan pelaksanaan games dikonfirmasi dalam lingkup paket yang disepakati.",
    },
    {
      id: "rekap-acara", title: "Cerita acara untuk laporan internal",
      description: "Rangkuman kegiatan dan pilihan momen terbaik dirapikan untuk membantu panitia menyusun laporan serta membagikan cerita kepada seluruh tim.",
      detail: "Format rekap, bahan dokumentasi, dan jadwal penyerahan disepakati sebelum acara; bukan laporan audit atau evaluasi karyawan.",
    },
  ],
  agendaOptions: [
    { id: "awarding", name: "Apresiasi & awarding karyawan", description: "Momen penghargaan untuk pencapaian tim, kontribusi individu, dan kolaborasi antar divisi.", timing: "Saat gala dinner", requirements: "Kategori dan penerima dari perusahaan; trofi, sertifikat, hadiah, serta kebutuhan panggung dihitung sesuai pilihan.", includedByDefault: false },
    { id: "talent-show", name: "Talent show antar divisi", description: "Panggung milik tim sendiri: musik, tari, atau penampilan kreatif yang membuat malam kebersamaan lebih personal.", timing: "Sela hiburan gala dinner", requirements: "Jumlah penampil, durasi, latihan, alat musik, dan kebutuhan teknis disepakati terlebih dahulu.", includedByDefault: false },
    { id: "workshop-budaya", name: "Workshop budaya Garut", description: "Pengalaman lokal bersama pelaku budaya, seperti pengenalan angklung atau praktik membatik sesuai ketersediaan mitra.", timing: "Sesi siang / pengganti aktivitas", requirements: "Fasilitator, bahan praktik, lokasi, kapasitas peserta, dan biaya dikonfirmasi dengan mitra lokal.", includedByDefault: false },
    { id: "refleksi-tim", name: "Refleksi & komitmen tim", description: "Sesi berbagi pengalaman, menyampaikan apresiasi, dan menyepakati langkah bersama setelah Raker.", timing: "Penutup Raker", requirements: "Tujuan sesi, moderator / fasilitator, ruang, dan perlengkapan disesuaikan dengan kebutuhan perusahaan.", includedByDefault: false },
  ],
  entertainment: [
    { id: "bajidoran", name: "Bajidoran + penari", description: "Perkusi Sunda yang hidup, ditemani penari. Paling khas Garut dan paling ramai saat tamu ikut bergoyang." },
    { id: "akustik", name: "Akustik", description: "Gitar dan vokal dengan volume santai. Nyaman untuk makan malam, sambutan, dan obrolan yang tetap jalan." },
    { id: "full-band", name: "Full band", description: "Band lengkap dengan sound system sendiri. Paling pas untuk puncak acara dan sesi dancing." },
    { id: "dangdut", name: "Dangdut", description: "Organ tunggal atau orkes dangdut bersama penyanyi. Untuk bagian paling seru di malam acara." },
  ],
  mcOptions: [
    { id: "pria-2", name: "Pria 2", description: "Dua pembawa acara pria. Cocok untuk agenda resmi dengan banyak sambutan dan serah terima." },
    { id: "pria-wanita", name: "Pria 1 + Wanita 1", description: "Pasangan MC pria dan wanita. Paling fleksibel untuk gala dinner, games, dan pengumuman doorprize." },
    { id: "wanita-2", name: "Wanita 2", description: "Dua pembawa acara wanita. Nuansa hangat dan kekeluargaan untuk acara komunitas atau keluarga besar." },
    { id: "pria-1", name: "Pria 1", description: "Satu pembawa acara pria untuk agenda yang singkat dan padat." },
    { id: "wanita-1", name: "Wanita 1", description: "Satu pembawa acara wanita untuk agenda yang singkat dan padat." },
  ],
  payment: {
    dpPercent: 30,
    balanceDue: "H-7 sebelum keberangkatan",
    rundownNote: "Jadwal di halaman ini masih rancangan. Rundown resmi — jam kegiatan, susunan acara, nama vendor, dan kontak lapangan — baru dikirim setelah uang muka (DP) diterima tim Nempo.",
  },
  notes: ["Semua harga adalah perkiraan dan dapat berubah setelah konfirmasi vendor.", "Bus sudah termasuk BBM, tol, parkir, dan driver.", "Belum termasuk belanja oleh-oleh pribadi dan tiket masuk tambahan."],
};

const PLANS: Record<string, { code: string; plan: TravelPlan }> = { "171819": { code: "171819", plan: elnusa } };

export function findTravelPlan(code: string): TravelPlan | null {
  const tried = code.trim();
  for (const { code: right, plan } of Object.values(PLANS)) {
    if (right.length !== tried.length) continue;
    let diff = 0;
    for (let i = 0; i < right.length; i++) diff |= right.charCodeAt(i) ^ tried.charCodeAt(i);
    if (diff === 0) return plan;
  }
  return null;
}

/** Team-only: every client plan with its access code, for the internal calculator. */
export function listTravelPlans(): { code: string; plan: TravelPlan }[] {
  return Object.values(PLANS).map(({ code, plan }) => ({ code, plan }));
}
