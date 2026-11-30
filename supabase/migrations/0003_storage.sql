-- PBP · bucket storage. Dijalankan di Supabase (skema storage tersedia di sana).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', true, 20971520, array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime']),
  ('bukti', 'bukti', false, 5242880, array['image/jpeg','image/png','image/webp','image/heic']),
  ('nota',  'nota',  false, 5242880, array['image/jpeg','image/png','image/webp','image/heic'])
on conflict (id) do nothing;

-- media: publik baca; hanya admin tulis. bukti & nota: privat, hanya admin (pembeli upload lewat route server).
create policy "media_baca_publik" on storage.objects for select to anon, authenticated using (bucket_id = 'media');
create policy "media_admin_tulis" on storage.objects for all to authenticated
  using (bucket_id in ('media','bukti','nota')) with check (bucket_id in ('media','bukti','nota'));
