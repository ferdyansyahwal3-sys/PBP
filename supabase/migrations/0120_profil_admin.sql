-- PBP · Profil di Pengaturan admin: nama tampilan dan foto (JPEG kecil sebagai data URL). Hanya dipakai panel admin.
-- Aman dijalankan ulang.
alter table settings add column if not exists profil_nama text;
alter table settings add column if not exists profil_foto text;
