-- Bucket media publik: foto tetap bisa dibuka lewat URL publik tanpa kebijakan SELECT.
-- Kebijakan lama membolehkan anon mendaftar semua nama file di bucket. Admin tetap lewat media_admin_tulis.
drop policy if exists "media_baca_publik" on storage.objects;
