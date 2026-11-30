-- Restore-after-remix seed. Run this with the database query tool right after a
-- remix, when the new project's database has the schema but no rows.
-- Every statement is idempotent (insert-if-missing), so running it twice is safe.
--
-- Accounts are NOT created here (auth needs the signup API), see the steps in
-- database/README.md section "Restore after remix", then re-run this file last.

-- Admin auto-grant rule (function + trigger on auth.users email confirmation).
CREATE OR REPLACE FUNCTION public.grant_allowlisted_admin()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND NEW.email IS NOT NULL
     AND EXISTS (SELECT 1 FROM public.admin_allowlist WHERE email = lower(NEW.email)) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.grant_allowlisted_admin() FROM PUBLIC, anon, authenticated;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_confirmed_grant_admin') THEN
    CREATE TRIGGER on_auth_user_confirmed_grant_admin
    AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.grant_allowlisted_admin();
  END IF;
END $$;

-- Admin allowlist (nempoadmin alias -> this email, see src/apps/cms/lib/admin-login.ts).
insert into public.admin_allowlist (email, note)
select 'nempogarut+admin@gmail.com', 'nempoadmin'
where not exists (select 1 from public.admin_allowlist where email = 'nempogarut+admin@gmail.com');

-- Team workspace rows for the nempoteam account (uid looked up by email, so it
-- works with whatever uid the fresh signup produced).
insert into public.profiles (id, username, display_name, created_at)
select u.id, 'nempoteam', 'Nempo Team', now() from auth.users u
where u.email = 'nempoteam@nempo.id'
and not exists (select 1 from public.profiles p where p.id = u.id);

insert into public.team_members (user_id, active, created_at)
select u.id, true, now() from auth.users u
where u.email = 'nempoteam@nempo.id'
and not exists (select 1 from public.team_members t where t.user_id = u.id);

-- Beranda carousel slides (keys match BUILTIN_HERO_SLIDES in src/pages/home.tsx).
insert into public.banners (builtin_key, title, subtitle, description, btn_text, link, accent, category, sort_order, active) values
('kala-muda-welcome', 'Ayo gabung komunitas anak muda', null, 'Kumpul, berkarya, dan tumbuh bareng Kala Muda — komunitas anak muda Garut.', null, null, null, null, 0, true),
('pasar-seni', 'Pasar Seni Garut', 'Coming Soon', 'Coming Soon 2027 · Garut, Jawa Barat', 'Lihat acaranya', '/pasar-seni-garut-2026', '#8C1D18', 'Coming Soon 2027', 1, true),
('lomba', 'Pasanggiri Jaipong', 'Lomba', 'Coming Soon 2027 · TK sampai SMP–SMA · Kuota 25 tiap kategori', 'Daftar lomba', '/lomba', '#B7791F', 'Road to Pasar Seni 2027', 2, true),
('layanan-event-organizer', 'Acara lebih tertata', 'Event Organizer', 'Dari konsep sampai pelaksanaan, kami bantu acara berjalan lebih rapi.', 'Rencanakan event', '/event-organizer', '#6366F1', 'Event Organizer', 3, true),
('layanan-wedding-organizer', 'Hari bahagia, dirancang rapi', 'Wedding Organizer', 'Rangkaian pernikahan terencana dengan tim yang menjaga setiap detail.', 'Rencanakan wedding', '/wedding-organizer', '#DB2777', 'Wedding Organizer', 4, true),
('layanan-sosmed-management', 'Brand tampil konsisten', 'Sosmed Management', 'Kelola strategi konten dan media sosial agar brand lebih konsisten.', 'Kelola sosmed', '/sosmed-management', '#E11D48', 'Sosmed Management', 5, true),
('layanan-wedding-invitation', 'Undangan terasa personal', 'Wedding Invitation', 'Bagikan cerita hari bahagia lewat undangan digital yang praktis.', 'Buat undangan', '/wedding-invitation', '#7C3AED', 'Wedding Invitation', 6, true),
('layanan-web-development', 'Website untuk bisnis Anda', 'Web Development', 'Website responsif untuk memperkuat layanan dan identitas bisnis.', 'Bangun website', '/web-development', '#0EA5E9', 'Web Development', 7, true),
('layanan-design-creative', 'Visual kreatif untuk brand', 'Design Creative', 'Materi visual yang selaras dengan karakter dan tujuan brand.', 'Lihat layanan kreatif', '/design-creative', '#D97706', 'Design Creative', 8, true),
('layanan-talent', 'Talenta lokal siap bersinar', 'Talent Management', 'Kembangkan potensi talenta lokal lewat manajemen dan kolaborasi.', 'Jelajahi talenta', '/talent', '#8B5CF6', 'Talent Management', 9, true),
('layanan-business-system', 'Operasional lebih terhubung', 'Business System', 'Rapikan proses bisnis dengan sistem digital yang saling terhubung.', 'Lihat sistem bisnis', '/business-system', '#0F766E', 'Business System', 10, true)
on conflict (builtin_key) where builtin_key is not null do nothing;

-- Brand partners (fallback list in src/pages/home.tsx).
insert into public.partners (name, color, sort_order, active)
select v.name, v.color, v.ord, true from (values
 ('Good Story Cafe','#c8a24a',1),('Temu Tarung','#e63946',2),('Kopi Jaya','#c77c3c',3),('Domusa','#7b61ff',4),('Biang Coffee','#a0522d',5),('Nazumi Cafe','#2a9d8f',6),('GGS Beauty','#d6336c',7)
) v(name,color,ord) where not exists (select 1 from public.partners p where p.name = v.name);

-- Nempo event portfolio (rows keyed by builtin_poster from src/data/event-portfolio.ts).
insert into public.portfolio_events (slug, name, location, start_date, end_date, badge, category, builtin_poster, link, active)
select v.slug, v.name, v.location, v.start_date, v.end_date, v.badge, v.category, v.builtin_poster, v.link, true from (values
 ('secangkir-kopi-biang-2025','Secangkir Kopi dengan Alunan Musik Tradisi di Akhir Tahun','Biang','2025-12-31'::date,null::date,'Musik Tradisi','Musik','secangkir-kopi-biang-2025',null::text),
 ('university-coffee-night-2026','University Coffee Night','Domusa','2026-01-18'::date,null::date,'Coffee Night','Musik','university-coffee-night-2026',null::text),
 ('lalana-pagi-2026','Lalana Pagi','Kopi Jaya','2026-02-01'::date,null::date,'Acara Pagi','Budaya','lalana-pagi-2026',null::text),
 ('ngahiji-boboran-siam-2026','Ngahiji dina Kebagjaan Boboran Siam','Situ Bagendit','2026-03-23'::date,null::date,'Boboran Siam','Budaya','ngahiji-boboran-siam-2026',null::text),
 ('temu-tarung-2026','Temu Tarung','SOR','2026-06-20'::date,'2026-06-21'::date,'Olahraga','Olahraga','temu-tarung-2026','https://www.instagram.com/p/DZEkb52hIHF/'),
 ('night-out-maxi-2026','Night Out Maxi','Temu Space','2026-08-22'::date,null::date,'Night Out','Musik','night-out-maxi-2026',null::text),
 ('color-the-beat-2026','Color The Beat','Biang','2026-08-29'::date,null::date,'Musik','Musik','color-the-beat-2026',null::text),
 ('riuh-rona-2026','Riuh Rona','Maru','2026-09-05'::date,null::date,'Event','Musik','riuh-rona-2026',null::text),
 ('opening-ggs-2026','Grand Opening GGS Beauty','GGS Beauty','2026-10-18'::date,null::date,'Opening','Opening','opening-ggs-2026',null::text),
 ('musicomedy-night-2026','MusiComedy Night','Good Story Cafe','2026-11-04'::date,null::date,'Musik & Komedi','Musik','musicomedy-night-2026','https://www.instagram.com/p/DfMTZ0GM2Bj/'),
 ('bajidoran-dj-2026','Bajidoran & DJ','Good Story Cafe','2026-11-20'::date,null::date,'Jaipong × DJ','Musik','bajidoran-dj-2026','https://www.instagram.com/p/DfzcOY0B5Wq/'),
 ('bajidoran-dj-27-november-2026','Bajidoran DJ','Good Story Cafe','2026-11-27'::date,null::date,'Jaipong × DJ','Musik','bajidoran-dj-27-november-2026','https://www.instagram.com/p/DgNK4o4sRLW/')
) v(slug,name,location,start_date,end_date,badge,category,builtin_poster,link)
on conflict (slug) do nothing;

-- Ticketed event (src/data/event-seed.ts).
insert into public.events (slug, name, title, category, date, time_start, time_end, location, description, organizer, price, guest_stars, image, banner_image, active, featured, crew_active, allow_voucher, service_fee_percent, visitors)
select 'musicomedy-night', 'MusiComedy Night', 'MusiComedy Night', 'Musik', '2026-11-04', '15:00', '23:00', 'Good Story Cafe, Jl. Sudirman Copong No. 11, Garut', 'Malam musik dan komedi bareng NEMPO.ID × Kala Muda di Good Story Cafe.', 'NEMPO.ID × Kala Muda', 0, '[{"name":"Saduli Ragap","role":"Bintang Tamu"}]'::jsonb, '/images/events/musicomedy-night-poster.webp', '/images/events/musicomedy-night-poster.webp', true, true, false, false, 0, 0
where not exists (select 1 from public.events where slug = 'musicomedy-night');

-- Media archive record (rebuilt from src/data/media-archive.json while empty).
insert into public.media_archive (id, manifest, updated_at)
select 'media-archive', '[{"pointer":"src/assets/home-thumbs/temu-tarung-instagram.webp.asset.json","filename":"temu-tarung-instagram-thumb.webp","source_url":"/__l5e/assets-v1/00ce8d0c-4b59-43cc-862f-a511d1c27cfd/temu-tarung-instagram.webp","url":"/__l5e/assets-v1/00ce8d0c-4b59-43cc-862f-a511d1c27cfd/temu-tarung-instagram.webp","size":50130,"content_type":"image/webp","sha256":"9a07bd30fb228f27809795f101a84ee5dce19e05e38845c25fd73d1283f5c686"},{"pointer":"src/assets/kalamuda-kegiatan-basecamp.jpg.asset.json","filename":"kalamuda-kegiatan-basecamp.jpg","source_url":"/__l5e/assets-v1/9b4fc051-a708-4d76-8145-f6f5612f9367/kalamuda-kegiatan-basecamp.jpg","url":"/__l5e/assets-v1/9b4fc051-a708-4d76-8145-f6f5612f9367/kalamuda-kegiatan-basecamp.jpg","size":213889,"content_type":"image/jpeg","sha256":"864dfc215a7efefc9bd6c7f36fd46cc9873c6cdf54c477eb51bf4fbd39093c51"},{"pointer":"src/assets/kalamuda-kegiatan-good-story-cafe.jpg.asset.json","filename":"kalamuda-kegiatan-good-story-cafe.jpg","source_url":"/__l5e/assets-v1/b83660cc-ef2a-4bf2-914a-24267df3c420/kalamuda-kegiatan-good-story-cafe.jpg","url":"/__l5e/assets-v1/b83660cc-ef2a-4bf2-914a-24267df3c420/kalamuda-kegiatan-good-story-cafe.jpg","size":244532,"content_type":"image/jpeg","sha256":"58aa35194db77bf081e2ab75a3e1ed537e5c5e662736ae391984db73dbb9a0ce"},{"pointer":"src/assets/kalamuda-kegiatan-hunting-foto.jpg.asset.json","filename":"kalamuda-kegiatan-hunting-foto.jpg","source_url":"/__l5e/assets-v1/5d4a3fab-5a9f-4217-9f3a-292f19d3453e/kalamuda-kegiatan-hunting-foto.jpg","url":"/__l5e/assets-v1/5d4a3fab-5a9f-4217-9f3a-292f19d3453e/kalamuda-kegiatan-hunting-foto.jpg","size":204257,"content_type":"image/jpeg","sha256":"634257e01e701273cadc74b96128f4d1a696b37d9e807c07a579da518d7bc66d"},{"pointer":"src/assets/kalamuda-kegiatan-nongkrong-outdoor.jpg.asset.json","filename":"kalamuda-kegiatan-nongkrong-outdoor.jpg","source_url":"/__l5e/assets-v1/54e5ffac-933f-493b-9f65-0cf3984899e5/kalamuda-kegiatan-nongkrong-outdoor.jpg","url":"/__l5e/assets-v1/54e5ffac-933f-493b-9f65-0cf3984899e5/kalamuda-kegiatan-nongkrong-outdoor.jpg","size":229287,"content_type":"image/jpeg","sha256":"94595001d7e8adef3ea24e0e3836ba5baa0d281aba29bd2adfabe3f91a2c751c"},{"pointer":"src/assets/lomba/jaipong-keser-bojong.mp3.asset.json","filename":"jaipong-keser-bojong.mp3","source_url":"/__l5e/assets-v1/1d1668e3-fc8d-4d2d-9efe-11fb7d1427e5/jaipong-keser-bojong.mp3","url":"/__l5e/assets-v1/1d1668e3-fc8d-4d2d-9efe-11fb7d1427e5/jaipong-keser-bojong.mp3","size":6833258,"content_type":"audio/mpeg","sha256":"03b74884d72c34d2d076e9c473d988b4c60e06d521918a0a42698478ad7343f9"},{"pointer":"src/assets/temu-tarung-instagram.webp.asset.json","filename":"temu-tarung-instagram.webp","source_url":"/__l5e/assets-v1/f6ca0fb9-3af3-4c09-a3e2-d44fac814b63/temu-tarung-instagram.webp","url":"/__l5e/assets-v1/f6ca0fb9-3af3-4c09-a3e2-d44fac814b63/temu-tarung-instagram.webp","size":189904,"content_type":"image/webp","sha256":"a70c5acf3a84786d52b8b660228714a205ffbb7867df90e81215dd7ad3ccb5dc"},{"pointer":"src/assets/videos/kala-muda-welcome-hd.mp4.asset.json","filename":"kala-muda-welcome-hd.mp4","source_url":"/__l5e/assets-v1/141bbb37-b7a2-466b-9d23-1bcafa3efa02/kala-muda-welcome-hd.mp4","url":"/__l5e/assets-v1/141bbb37-b7a2-466b-9d23-1bcafa3efa02/kala-muda-welcome-hd.mp4","size":2040582,"content_type":"video/mp4","sha256":"6034886f332dad1c9d819c263fc059d667aaa07da29b06bca809bbdcc68e3681"},{"pointer":"src/assets/videos/kala-muda-welcome-poster.webp.asset.json","filename":"kala-muda-welcome-poster.webp","source_url":"/__l5e/assets-v1/27ca67ea-66fb-4ccf-ac7a-547bd45e04a8/kala-muda-welcome-poster.webp","url":"/__l5e/assets-v1/27ca67ea-66fb-4ccf-ac7a-547bd45e04a8/kala-muda-welcome-poster.webp","size":186860,"content_type":"image/webp","sha256":"082465e2b20b961f856dc03f370bea0a66b9a97cac1622e0e559623861d72135"},{"pointer":"src/assets/videos/nail-art-teteh-motor-poster.webp.asset.json","filename":"nail-art-teteh-motor-poster.webp","source_url":"/__l5e/assets-v1/a2e8fd14-5d88-4c34-b628-d262c9a2d386/nail-art-teteh-motor-poster.webp","url":"/__l5e/assets-v1/a2e8fd14-5d88-4c34-b628-d262c9a2d386/nail-art-teteh-motor-poster.webp","size":95078,"content_type":"image/webp","sha256":"e831d77a582d4527ca0dd236a2ff9230c409f71e59dcf967955138870abc9bc1"},{"pointer":"src/assets/videos/nail-art-teteh-motor.mp4.asset.json","filename":"nail-art-teteh-motor.mp4","source_url":"/__l5e/assets-v1/f44f1474-483d-4d4b-a021-d2ded6040e4a/nail-art-teteh-motor.mp4","url":"/__l5e/assets-v1/f44f1474-483d-4d4b-a021-d2ded6040e4a/nail-art-teteh-motor.mp4","size":1505939,"content_type":"video/mp4","sha256":"cfa51d6a43b8e63799eb67b25580fcd10c9d5c8157d5734b49d4a4a825f785d7"},{"pointer":"src/assets/videos/pasar-seni-coming-soon-poster.jpg.asset.json","filename":"pasar-seni-coming-soon-poster.jpg","source_url":"/__l5e/assets-v1/4c258df0-9e7b-4fbe-936c-424ef73bafb0/pasar-seni-coming-soon-poster.jpg","url":"/__l5e/assets-v1/4c258df0-9e7b-4fbe-936c-424ef73bafb0/pasar-seni-coming-soon-poster.jpg","size":59516,"content_type":"image/jpeg","sha256":"44d1be68c7906141a8d28e65141790e0d8083e0d80e1cdffe6af3dedd7c80bd0"},{"pointer":"src/assets/videos/pasar-seni-coming-soon.mp4.asset.json","filename":"pasar-seni-coming-soon.mp4","source_url":"/__l5e/assets-v1/e4f78d6d-3959-4432-85e9-79da171f0281/pasar-seni-coming-soon.mp4","url":"/__l5e/assets-v1/e4f78d6d-3959-4432-85e9-79da171f0281/pasar-seni-coming-soon.mp4","size":1552656,"content_type":"video/mp4","sha256":"643ff74697c96321a01de0a19865cf6cc5c22f661e253cbcce9ac6fa36ded673"}]'::jsonb, now()
where not exists (select 1 from public.media_archive);
