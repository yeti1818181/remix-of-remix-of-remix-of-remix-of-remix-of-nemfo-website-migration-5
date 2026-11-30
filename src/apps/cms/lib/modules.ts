export type ModuleSpec = { title: string; description: string; endpoint?: string; fields?: Array<{ key: string; label: string; type?: 'textarea' | 'number' | 'checkbox' | 'date' | 'url'; required?: boolean }>; readonly?: boolean };
type FieldDefinition = NonNullable<ModuleSpec['fields']>[number];
const fields = (...items: FieldDefinition[]) => items;
export const modules: Record<string, ModuleSpec> = {
  events: { title:'Event Bertiket', description:'Acara yang tampil di halaman Event situs (tiket, jadwal, lokasi).', fields: fields(
    {key:'title',label:'Judul acara',required:true},{key:'name',label:'Nama singkat'},{key:'slug',label:'Slug (alamat halaman)'},{key:'category',label:'Kategori'},
    {key:'date',label:'Tanggal',type:'date'},{key:'time_start',label:'Jam mulai'},{key:'time_end',label:'Jam selesai'},{key:'location',label:'Lokasi'},
    {key:'organizer',label:'Penyelenggara'},{key:'price',label:'Harga mulai (Rp)',type:'number'},{key:'description',label:'Deskripsi',type:'textarea'},
    {key:'image',label:'URL poster',type:'url'},{key:'featured',label:'Unggulan',type:'checkbox'},{key:'active',label:'Tampil di situs',type:'checkbox'}) },
  berita: { title:'Berita & Artikel', description:'Tinjau dan kelola kabar lokal untuk publik Garut.', fields: fields(
    {key:'title',label:'Judul',required:true},{key:'slug',label:'Slug'},{key:'summary',label:'Ringkasan',type:'textarea'},{key:'content',label:'Isi berita',type:'textarea'},
    {key:'category',label:'Kategori'},{key:'source_name',label:'Sumber'},{key:'source_url',label:'URL sumber',type:'url'},{key:'status',label:'Status'},
    {key:'published_at',label:'Tanggal publikasi',type:'date'},{key:'image',label:'URL gambar',type:'url'}) },
  banners: {title:'Banner Beranda',description:'Slide besar di bagian atas Beranda. Matikan "Tampil" untuk menyembunyikan, ubah urutan untuk menggeser. Gambar kosong = gambar bawaan.',fields:fields({key:'title',label:'Judul',required:true},{key:'category',label:'Label kecil'},{key:'description',label:'Deskripsi',type:'textarea'},{key:'btn_text',label:'Teks tombol'},{key:'link',label:'Tautan'},{key:'image',label:'URL gambar (opsional)',type:'url'},{key:'accent',label:'Warna aksen (#hex)'},{key:'sort_order',label:'Urutan',type:'number'},{key:'active',label:'Tampil',type:'checkbox'})},
  partners: {title:'Mitra Kami',description:'Nama mitra yang berjalan di bagian Mitra Beranda.',fields:fields({key:'name',label:'Nama mitra',required:true},{key:'color',label:'Warna (#hex)'},{key:'sort_order',label:'Urutan',type:'number'},{key:'active',label:'Tampil',type:'checkbox'})},
  partnership: {title:'Kerja Sama',description:'Pengajuan kerja sama dari brand dan mitra lewat halaman Program.',fields:fields(
    {key:'brand_name',label:'Nama brand',required:true},{key:'contact_name',label:'Nama PIC',required:true},
    {key:'whatsapp',label:'Nomor WhatsApp',required:true},{key:'email',label:'Email',required:true},
    {key:'brand_category',label:'Kategori brand'},{key:'collaboration_types',label:'Bentuk kerja sama',type:'textarea'},
    {key:'budget_range',label:'Kisaran anggaran'},{key:'message',label:'Usulan',type:'textarea'},
    {key:'status',label:'Status (diajukan/diproses/diterima/ditolak)'})},
  'event-orders':{title:'Pesanan Tiket',description:'Pantau dan proses pesanan tiket acara.',endpoint:'/api/event-orders',readonly:true},
  'ticket-scanner':{title:'Scan Tiket Masuk',description:'Validasi kode tiket pada layanan tiket Garut.',readonly:true},
  'settings':{title:'Pengaturan',description:'Pengaturan CMS Nempo Organizer Garut.',fields:fields({key:'key',label:'Kunci',required:true},{key:'value',label:'Nilai',type:'textarea'})},
  'backup':{title:'Backup Data',description:'Ekspor atau pulihkan data layanan CMS.',readonly:true},
};
const titles: Record<string,string> = {
  'price-list':'Daftar Harga','digital-services':'Layanan Digital',notifications:'Notifikasi',
  'talent':'Talent Studio','talent-portfolio':'Karya Talent','talent-banner':'Banner Talent',
};
for (const [slug,title] of Object.entries(titles)) modules[slug] = { title, description:`Kelola data ${title.toLocaleLowerCase('id-ID')} pada layanan Garut.` };
import { supportedSlugs } from '@/apps/cms/lib/api';
import { siteMenus } from '@/apps/cms/lib/site-menus';
const allNavGroups = [
  {label:'NEMPO ORGANIZER',items:[['Dashboard','/'],['Acara Nempo','/acara'],['Banner Beranda','/banners'],['Banner Promo','/promo-banners'],['Mitra Kami','/partners'],['Event Bertiket','/events'],['Pesanan Tiket','/event-orders'],['Scan Tiket','/ticket-scanner'],['Berita & Artikel','/berita'],['Talent Studio','/talent'],['Karya Talent','/talent-portfolio'],['Banner Talent','/talent-banner'],['Isi Halaman Situs','/isi-halaman'],['Kerja Sama','/partnership'],['Pendaftar Lomba','/lomba']]},
  {label:'LAYANAN',items:[['Daftar Harga','/price-list'],['Layanan Digital','/digital-services']]},
  {label:'SISTEM',items:[['Notifikasi','/notifications'],['Backup Data','/backup'],['Pengaturan','/settings']]},
];

export const navGroups = [
  ...allNavGroups.slice(0,1),
  {label:'MENU SITUS',items:siteMenus.map(m=>[m.label,`/menu/${m.id}`])},
  ...allNavGroups.slice(1),
].map(g=>({...g,items:g.items.filter(([,href])=>href==='/'||href.startsWith('/menu/')||supportedSlugs.has(href.slice(1)))})).filter(g=>g.items.length);
for (const slug of Object.keys(modules)) if (!supportedSlugs.has(slug)) delete modules[slug];
