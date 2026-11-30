// Setiap menu di situs punya pintu sendiri di sidebar admin.
// keys = berkas src/data yang dipakai halaman itu (diedit lewat page_content);
// admin = halaman admin khusus yang sudah ada untuk menu itu.
export type SiteMenu = { id: string; label: string; site: string; keys: string[]; admin?: [string, string][] };

export const siteMenus: SiteMenu[] = [
  { id: 'beranda', label: 'Beranda', site: '/', keys: ['home-service-banners', 'kala-muda-welcome'], admin: [['Banner Beranda', '/banners'], ['Mitra Kami', '/partners']] },
  { id: 'event-organizer', label: 'Event Organizer', site: '/event-organizer', keys: ['eo-testimonials', 'liaison-officer'] },
  { id: 'wedding-organizer', label: 'Wedding Organizer', site: '/wedding-organizer', keys: ['wedding-packages', 'wedding-advantages', 'wedding-concepts', 'wedding-content-creator'] },
  { id: 'sosmed-management', label: 'Sosmed Management', site: '/sosmed-management', keys: ['sosmed-packages', 'sosmed-portfolio'] },
  { id: 'wedding-invitation', label: 'Wedding Invitation', site: '/wedding-invitation', keys: ['wedding-invitation', 'invitation-themes'] },
  { id: 'web-development', label: 'Web Development', site: '/web-development', keys: ['web-development'] },
  { id: 'design-creative', label: 'Design Creative', site: '/design-creative', keys: ['design-creative'] },
  { id: 'talent-management', label: 'Talent Management', site: '/talent', keys: ['talent-management'] },
  { id: 'business-system', label: 'Business System', site: '/business-system', keys: ['business-system'] },
  { id: 'tour-travel', label: 'Tour and Travel', site: '/tour-travel', keys: ['tour-travel'] },
  { id: 'komunitas', label: 'Nempo Community', site: '/komunitas', keys: ['community-recruitment', 'kala-muda-welcome'] },
  { id: 'produk-custom', label: 'Produk Custom', site: '/produk-custom', keys: ['produk-custom', 'tumbler-custom', 'custom-garut'] },
  { id: 'momen-digital', label: 'Momen Digital', site: '/year-book', keys: ['year-book', 'momen-digital', 'momen-event', 'momen-grup', 'momen-kelas', 'momen-komunitas', 'momen-organisasi', 'ucapan-spesial', 'ucapan-feed'] },
  { id: 'program', label: 'Program', site: '/program', keys: ['program', 'partnership-proposal', 'temu-tarung'], admin: [['Kerja Sama', '/partnership']] },
  { id: 'lomba', label: 'Lomba', site: '/lomba', keys: ['lomba', 'pasar-seni-garut-2026'], admin: [['Pendaftar Lomba', '/lomba']] },
  { id: 'recruitment', label: 'Recruitment', site: '/recruitment', keys: ['community-recruitment'] },
  { id: 'event', label: 'Event', site: '/event', keys: [], admin: [['Event Bertiket', '/events'], ['Pesanan Tiket', '/event-orders']] },
  { id: 'portofolio', label: 'Portofolio', site: '/portofolio', keys: [], admin: [['Acara Nempo', '/acara']] },
  { id: 'lainnya', label: 'Halaman lainnya', site: '/', keys: ['buddy-chat', 'cafe-layout'] },
];
