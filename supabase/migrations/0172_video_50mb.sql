-- Batas file bucket media dinaikkan dari 20 MB ke 50 MB (maksimal paket gratis Supabase). Aman dijalankan ulang.
-- Batas global di Dashboard > Storage > Settings (Upload file size limit) juga harus >= 50 MB.
update storage.buckets set file_size_limit = 52428800 where id = 'media';
