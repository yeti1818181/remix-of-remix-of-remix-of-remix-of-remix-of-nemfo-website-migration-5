import { NEMPO_CONSULT_URL } from "@/lib/contact";

export const tourTravel = {
  title: "Tour and Travel",
  description: "Rencanakan perjalanan bersama Nempo. Dari liburan bersama keluarga sampai perjalanan komunitas dan gathering tim.",
  status: "Konsultasi perjalanan",
  servicesTitle: "Perjalanan sesuai kebutuhanmu",
  services: [
    { title: "Private Trip", description: "Rencana perjalanan untuk keluarga atau sahabat, dengan tujuan dan waktu yang dibicarakan bersama." },
    { title: "Group Trip", description: "Perjalanan rombongan sekolah, komunitas, atau organisasi dengan susunan kegiatan sesuai kebutuhan." },
    { title: "Gathering & Outbound", description: "Diskusikan perjalanan tim, kebersamaan perusahaan, dan pilihan kegiatan di luar ruang." },
    { title: "Custom Trip", description: "Punya tujuan sendiri? Ceritakan ide perjalananmu dan konsultasikan rutenya bersama tim Nempo." },
  ],
  note: "Tujuan, jadwal, fasilitas, ketersediaan, dan biaya dikonfirmasi bersama tim Nempo sebelum pemesanan. Harga Wisata Jeep Garut tercantum per orang; trip lain belum punya harga paket tetap.",
  consultationTitle: "Mau pergi ke mana?",
  consultationDescription: "Ceritakan tujuan, jumlah peserta, dan rencana waktumu.",
  button: "Konsultasi via WhatsApp",
};

export const travelEditorial = {
  heroLine: "Ganti suasana. Bawa pulang cerita.",
  heroDescription: "Udara pegunungan, langkah di tepi pantai, atau waktu berkualitas bersama orang terdekat. Perjalanan berikutnya dimulai dari keinginanmu.",
  heroButton: "Mulai rencana trip",
  inspirationLabel: "MAU KE MANA KITA?",
  inspirationTitle: "Pilih suasana, bukan sekadar tujuan.",
  inspirationDescription: "Beberapa ide untuk perjalananmu. Rute dan destinasi akhirnya kita diskusikan bersama.",
  inspirations: [
    { title: "Sejuknya pegunungan", subtitle: "Pelan-pelan, nikmati pemandangan.", tag: "Alam & udara segar", destination: "Pegunungan dan kebun teh di Garut", description: "Jalan santai, hamparan kebun teh, dan jeda dari rutinitas. Cocok untuk kamu yang ingin kembali dekat dengan alam." },
    { title: "Sehari di tepi pantai", subtitle: "Ombak, angin, dan obrolan panjang.", tag: "Pantai & santai", destination: "Pantai di selatan Jawa Barat", description: "Nikmati suasana pesisir bersama keluarga atau sahabat. Diskusikan pilihan pantai dan waktu perjalanan yang nyaman." },
    { title: "Cerita bareng teman", subtitle: "Tujuannya seru, kebersamaannya lebih seru.", tag: "Komunitas & gathering", destination: "Trip alam bersama komunitas atau tim", description: "Dari jalan-jalan ringan sampai kegiatan kebersamaan di alam. Susun agenda yang pas dengan energi rombonganmu." },
  ],
  serviceLabel: "SIAPA TEMAN JALANMU?",
  serviceIntro: "Setiap rombongan punya cerita sendiri. Pilih jenis perjalanan yang paling dekat dengan rencanamu.",
  serviceTags: ["Keluarga & sahabat", "Sekolah & komunitas", "Tim & perusahaan", "Rute pilihanmu"],
  planningTitle: "Rencana jelas, perjalanan lebih nyaman.",
  planningDescription: "Tidak perlu sudah punya itinerary lengkap. Mulai dari ide sederhana, lalu kita bahas detailnya.",
  steps: [
    { title: "Ceritakan keinginanmu", description: "Tujuan, perkiraan peserta, waktu, dan suasana perjalanan yang kamu inginkan." },
    { title: "Bahas rute & kebutuhan", description: "Diskusikan agenda, transportasi, pilihan aktivitas, serta kebutuhan rombongan." },
    { title: "Konfirmasi sebelum berangkat", description: "Jadwal, fasilitas, ketersediaan, dan biaya harus disepakati terlebih dahulu." },
  ],
  faqTitle: "Sebelum mulai perjalanan",
  faqs: [
    { question: "Belum tahu tujuan, bisa konsultasi?", answer: "Bisa. Ceritakan suasana yang kamu cari, dari alam yang tenang sampai kegiatan bersama tim. Tujuan dan rutenya bisa dibicarakan." },
    { question: "Apakah sudah ada harga paket?", answer: "Untuk Wisata Jeep Garut sudah ada harga per orang di atas. Trip lainnya belum punya harga paket tetap; perkiraan biaya mengikuti tujuan, jumlah peserta, jadwal, fasilitas, dan ketersediaan yang dikonfirmasi bersama tim Nempo." },
    { question: "Bisa mengajukan agenda sendiri?", answer: "Bisa. Sampaikan tempat yang ingin dikunjungi, titik keberangkatan, dan aktivitas yang kamu harapkan melalui pilihan Custom Trip." },
    { question: "Mengisi formulir berarti sudah booking?", answer: "Belum. Formulir ini menyiapkan pesan konsultasi WhatsApp. Pemesanan baru dilanjutkan setelah detail perjalanan dan biaya dikonfirmasi bersama." },
  ],
  formLabel: "PERJALANANMU DIMULAI DI SINI",
  formNote: "Konsultasi dulu, putuskan setelah detailnya jelas.",
  photoNote: "Foto menggambarkan suasana perjalanan, bukan dokumentasi paket yang sudah berlangsung.",
  bonusLabel: "BONUS DARI NEMPO",
  bonusTitle: "Dokumentasi yang langsung bisa dipakai tim",
  bonusDescription: "Agency lain biasanya mengirim file mentah beberapa hari setelah acara. Nempo merapikannya jadi satu halaman website dan merilis laporan di hari yang sama.",
  bonus: [
    { id: "dokumentasi-digital", title: "Dokumentasi digital dalam satu tautan", description: "Semua foto dan video kegiatan dirapikan menjadi satu halaman website. Cukup bagikan tautannya, seluruh tim bisa membuka, menyimpan, dan membagikan hasilnya sendiri-sendiri tanpa menunggu file dikirim satu per satu.", detail: "Halaman dokumentasi dibuat khusus untuk kegiatan Anda dan bisa dibuka di ponsel maupun laptop." },
    { id: "live-report", title: "Live report kegiatan, edit hari yang sama", description: "Tim dokumentasi Nempo meliput jalannya acara dan merilis laporan singkat di hari yang sama, jadi cerita kegiatan sudah bisa dibagikan saat suasananya masih hangat.", detail: "Jumlah laporan dan waktu terbitnya dikonfirmasi bersama tim sebelum hari-H." },
  ],
};

export function tourTravelConsultUrl(service: string, destination: string, participants: string, date: string, notes: string) {
  const url = new URL(NEMPO_CONSULT_URL);
  url.searchParams.set("text", [
    "Halo Nempo, saya ingin konsultasi Tour and Travel.",
    `Jenis perjalanan: ${service}`,
    `Tujuan: ${destination.trim() || "Ingin diskusi"}`,
    `Jumlah peserta: ${participants.trim() || "Belum ditentukan"}`,
    `Rencana tanggal: ${date || "Fleksibel"}`,
    notes.trim() ? `Catatan: ${notes.trim()}` : "",
    "Mohon informasi rencana perjalanan, fasilitas, ketersediaan, dan perkiraan biayanya.",
  ].filter(Boolean).join("\n"));
  return url.toString();
}