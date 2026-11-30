-- Safe built-in price data only; no credentials, user identities or private files.
-- Restore after remix via the database tool. Never overwrite existing prices.
UPDATE public.team_base_prices
SET item = 'Big Bus non-legrest', details = 'Big bus tanpa legrest', price = 4750000,
    unit = 'per bus per hari', notes = 'Kebutuhan 3 bus. Tarif Rp4.750.000 per bus per hari.', updated_at = now()
WHERE category = 'Transportasi' AND item = 'Bus' AND details = 'Bus biasa';
-- Identify the previously imported hotel offer without changing its prices.
UPDATE public.team_base_prices
SET category = 'Akomodasi · Sabda Alam',
    item = replace(item, 'Hotel - ', 'Sabda Alam - '),
    notes = regexp_replace(notes, ' 16-18 Des 2026\.', '', 'g') || ' Tersedia: 16, 17, 18 Desember 2026.'
WHERE category = 'Akomodasi' AND item LIKE 'Hotel - %';
UPDATE public.team_base_prices
SET category = 'Akomodasi · Sabda Alam',
    notes = 'Tersedia: 16, 17, 18 Desember 2026. Rincian harga pada baris Sabda Alam.'
WHERE category = 'Akomodasi' AND item = 'Hotel' AND details = 'Sabda Alam';

INSERT INTO public.team_base_prices (sort_order, category, item, details, price, unit, notes)
SELECT v.* FROM (VALUES
  (1, 'Transportasi', 'Big Bus non-legrest', 'Big bus tanpa legrest', 4750000::numeric, 'per bus per hari', 'Kebutuhan 3 bus. Tarif Rp4.750.000 per bus per hari.'),
  (2, 'Transportasi', 'Bus', 'Bus dengan legrest', NULL::numeric, '', 'Pilihan jenis bus; harga belum dicantumkan.'),
  (3, 'Akomodasi · Sabda Alam', 'Hotel', 'Sabda Alam', NULL::numeric, '', 'Tersedia: 16, 17, 18 Desember 2026. Rincian harga pada baris Sabda Alam.'),
  (4, 'Akomodasi', 'Hotel', 'Cahaya Villa', NULL::numeric, '', 'Pilihan hotel; harga belum dicantumkan.'),
  (5, 'Aktivitas', 'Rafting', 'Rafting', 250000, 'per pax', ''),
  (6, 'Aktivitas', 'Jeep', 'Gunung Guntur (Guntur)', 150000, 'per pax', ''),
  (7, 'Aktivitas', 'Fun Game', 'Fun game', 40000, 'per orang', ''),
  (8, 'Dokumentasi', 'Dokumentasi', 'Dokumentasi kegiatan', 5000000, 'paket', ''),
  (9, 'Gala Dinner', 'Dekorasi Simpel', 'Dekorasi gala dinner', 2500000, 'paket', 'Pilihan dekorasi gala dinner.'),
  (21, 'Gala Dinner', 'Dekorasi Oke', 'Dekorasi gala dinner', 5000000, 'paket', 'Pilihan dekorasi gala dinner.'),
  (10, 'Gala Dinner', 'MC', 'MC gala dinner', 500000, 'per MC', ''),
  (11, 'Gala Dinner', 'Band', 'Band', 6000000, 'paket', ''),
  (12, 'Gala Dinner', 'Bajidor Etnik', 'Penari (5 orang), Terompet, Kecapi, Kendang, Perkusi, Kentrung, Juru kawih (2 orang), MC (1 orang)', 6000000, 'paket', 'Bagian dari penampilan Bajidor Etnik.'),
  (13, 'Gala Dinner', 'Dangdut', 'Penyanyi (4 orang), MC (1 orang), Organ, Kendang, Kentrung, Gobras, Terompet', 6000000, 'paket', 'Bagian dari penampilan dangdut.'),
  (14, 'Hiburan', 'Akustik', 'Penampilan akustik', 3000000, 'paket', ''),
  (15, 'Operasional', 'TL', 'Tour leader (gaji per orang per hari)', 250000, 'per orang per hari', 'Dihitung: jumlah tour leader × hari kerja × harga per orang per hari.'),
 (5,'Akomodasi · Sabda Alam','Sabda Alam - Meriah','13 kamar × 1 malam, 2 pax/kamar (26 pax)',7800000::numeric,'paket','Publish 750.000/kamar, diskon 600.000/kamar. Tersedia: 16, 17, 18 Desember 2026.'),
 (6,'Akomodasi · Sabda Alam','Sabda Alam - Indah','3 kamar × 1 malam, 2 pax/kamar (6 pax)',1920000,'paket','Publish 800.000/kamar, diskon 640.000/kamar. Tersedia: 16, 17, 18 Desember 2026.'),
 (7,'Akomodasi · Sabda Alam','Sabda Alam - Penthouse','1 kamar × 1 malam, 2 pax/kamar (2 pax)',680000,'paket','Publish 850.000/kamar, diskon 680.000/kamar. Tersedia: 16, 17, 18 Desember 2026.'),
 (8,'Akomodasi · Sabda Alam','Sabda Alam - Anggun (VIP)','6 kamar × 1 malam, 1 pax/kamar (6 pax)',6240000,'paket','Publish 1.300.000/kamar, diskon 1.040.000/kamar. Tersedia: 16, 17, 18 Desember 2026.'),
 (9,'Akomodasi · Sabda Alam','Sabda Alam - Anggun','5 kamar × 1 malam, 2 pax/kamar (10 pax)',5200000,'paket','Publish 1.300.000/kamar, diskon 1.040.000/kamar. Tersedia: 16, 17, 18 Desember 2026.'),
 (10,'Akomodasi · Sabda Alam','Sabda Alam - Akbar','1 kamar × 1 malam, 2 pax/kamar (2 pax)',1440000,'paket','Publish 1.800.000/kamar, diskon 1.440.000/kamar. Tersedia: 16, 17, 18 Desember 2026.'),
 (11,'Akomodasi · Sabda Alam','Sabda Alam - Suite Asri','3 kamar × 1 malam, 6 pax/kamar (18 pax)',7440000,'paket','Publish 3.100.000/kamar, diskon 2.480.000/kamar. Tersedia: 16, 17, 18 Desember 2026.'),
 (12,'Akomodasi · Sabda Alam','Sabda Alam - Suite Anggun','1 kamar × 1 malam, 6 pax/kamar (6 pax)',3600000,'paket','Publish 4.500.000/kamar, diskon 3.600.000/kamar. Tersedia: 16, 17, 18 Desember 2026.'),
 (13,'Akomodasi · Sabda Alam','Sabda Alam - Suite Akbar','1 kamar × 1 malam, 6 pax/kamar (6 pax)',4000000,'paket','Publish 5.000.000/kamar, diskon 4.000.000/kamar. Tersedia: 16, 17, 18 Desember 2026.'),
 (14,'Akomodasi · Sabda Alam','Sabda Alam - Extra Bed','68 extra bed × 1 malam',15300000,'paket','225.000/extra bed. Tersedia: 16, 17, 18 Desember 2026.'),
 (15,'Akomodasi · Sabda Alam','Sabda Alam - Lunch','Makan siang di hotel',150000,'per pax','Publish 180.000, diskon 150.000/pax. Tersedia: 16, 17, 18 Desember 2026.'),
 (16,'Akomodasi · Sabda Alam','Sabda Alam - Dinner','Makan malam di hotel',150000,'per pax','Publish 180.000, diskon 150.000/pax. Tersedia: 16, 17, 18 Desember 2026.')
) AS v(sort_order, category, item, details, price, unit, notes)
WHERE NOT EXISTS (
  SELECT 1 FROM public.team_base_prices p
  WHERE p.category = v.category AND p.item = v.item AND p.details = v.details
);

-- The package-wide brief belongs above the calculator, not on a hotel offer.
-- Remove the mistakenly attached brief without changing Sabda Alam availability.
UPDATE public.team_base_prices
SET notes = rtrim(split_part(notes, ' Keterangan paket:', 1)),
    updated_at = now()
WHERE category = 'Akomodasi · Sabda Alam' AND notes LIKE '% Keterangan paket:%';
