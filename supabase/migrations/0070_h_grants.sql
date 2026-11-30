-- PBP · kelompok H · hak akses tabel. Project Supabase baru TIDAK memberi hak otomatis pada tabel baru di schema public,
-- jadi tanpa ini admin (authenticated) dan service_role ditolak ("permission denied") walau RLS-nya benar.
-- Anon sengaja TIDAK diberi hak umum: hak baca anon hanya yang diberikan eksplisit di 0002 dan 0021 (+ view publik).
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to authenticated, service_role;
grant all on all sequences in schema public to authenticated, service_role;
grant all on all functions in schema public to authenticated, service_role;

-- Tabel/fungsi yang dibuat migrasi kelompok lain nanti otomatis ikut (dijalankan oleh role yang sama).
alter default privileges in schema public grant all on tables to authenticated, service_role;
alter default privileges in schema public grant all on sequences to authenticated, service_role;
alter default privileges in schema public grant all on functions to authenticated, service_role;
