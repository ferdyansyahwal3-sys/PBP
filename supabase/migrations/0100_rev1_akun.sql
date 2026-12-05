-- PBP · Revisi 1 E (akun pembeli: T4, S6).
--
-- PENTING: sebelum migrasi ini, "login" = admin (policy admin_semua memberi akses penuh ke semua pengguna
-- authenticated). Begitu pembeli bisa mendaftar, itu harus ditutup. JALANKAN MIGRASI INI DULU, baru nyalakan
-- pendaftaran di dashboard Supabase.

-- 1. Siapa admin.
create table if not exists admin_pengguna (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dibuat_pada timestamptz not null default now()
);
alter table admin_pengguna enable row level security;
revoke all on admin_pengguna from anon, authenticated;
-- Saat migrasi dijalankan dan hanya ada satu akun (admin tunggal), akun itu didaftarkan sebagai admin.
-- Bila akunnya lebih dari satu, tidak ada yang didaftarkan: jalankan scripts/seed-admin.mjs.
insert into admin_pengguna (user_id)
  select id from auth.users where (select count(*) from auth.users) = 1
  on conflict do nothing;

create or replace function adalah_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_pengguna where user_id = auth.uid())
$$;
revoke all on function adalah_admin() from public, anon;
grant execute on function adalah_admin() to authenticated, service_role;

-- 2. Semua policy "admin_semua" hanya untuk admin.
do $$
declare r record;
begin
  for r in select schemaname, tablename from pg_policies where policyname = 'admin_semua' loop
    execute format('drop policy "admin_semua" on %I.%I', r.schemaname, r.tablename);
    execute format('create policy "admin_semua" on %I.%I for all to authenticated using ((select adalah_admin())) with check ((select adalah_admin()))', r.schemaname, r.tablename);
  end loop;
end $$;

drop policy if exists "media_admin_tulis" on storage.objects;
create policy "media_admin_tulis" on storage.objects for all to authenticated
  using (bucket_id in ('media','bukti','nota') and (select adalah_admin()))
  with check (bucket_id in ('media','bukti','nota') and (select adalah_admin()));

-- 3. Celah dari 0070 (grant all ke authenticated):
--    view publik berjalan sebagai pemiliknya (melewati RLS), jadi hak tulis lewat view harus dicabut;
--    RPC transaksi hanya boleh dipanggil server.
revoke all on snakes_public, settings_public from anon, authenticated;
grant select on snakes_public, settings_public to anon, authenticated;
revoke all on function a_sapu_kedaluwarsa(uuid), a_buat_transaksi(jsonb) from public, anon, authenticated;

-- 4. Data pembeli (S6) dan pemilik pesanan.
create table if not exists pembeli (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nama text not null default '',
  email text not null default '',
  hp text not null default '',
  provinsi text not null default '',
  kota text not null default '',
  kecamatan text not null default '',
  kelurahan text not null default '',
  jalan text not null default '',
  rt text not null default '',
  rw text not null default '',
  kode_pos text not null default '',
  dibuat_pada timestamptz not null default now(),
  diubah_pada timestamptz not null default now()
);
alter table pembeli enable row level security;
revoke all on pembeli from anon;
-- pembeli hanya membaca barisnya sendiri; menulis lewat server (service_role)
create policy "pembeli_baca_sendiri" on pembeli for select to authenticated using (user_id = (select auth.uid()));
create policy "admin_semua" on pembeli for all to authenticated using ((select adalah_admin())) with check ((select adalah_admin()));

alter table orders add column if not exists akun_id uuid references auth.users(id) on delete set null;
create index if not exists orders_akun_idx on orders (akun_id, dibuat_pada desc);
