-- PBP · notifikasi: web push (admin + pembeli) dan kabar ular baru.
-- Semua tabel hanya dibaca/ditulis server (service_role). Jalankan SEBELUM kode ini di-deploy.

-- Perangkat yang mengizinkan notifikasi HP.
create table if not exists push_langganan (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  jenis text not null check (jenis in ('admin', 'pembeli')),
  user_id uuid references auth.users(id) on delete cascade,
  dibuat_pada timestamptz not null default now(),
  unique (endpoint, jenis)
);

-- Pilihan email kabar ular baru. Tidak ada baris = menerima (bawaan aktif).
create table if not exists kabar_pref (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email_ular boolean not null default true,
  diubah_pada timestamptz not null default now()
);

-- Ular yang sudah dikabarkan.
create table if not exists kabar_ular (
  snake_id uuid primary key references snakes(id) on delete cascade,
  dikabari_pada timestamptz not null default now()
);

-- Antrean email kabar (dicicil supaya tidak menghabiskan jatah harian layanan email).
create table if not exists kabar_antrean (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  snake_ids uuid[] not null,
  status text not null default 'antre' check (status in ('antre', 'mengirim', 'terkirim', 'gagal', 'batal')),
  galat text,
  dibuat_pada timestamptz not null default now(),
  diambil_pada timestamptz,
  dikirim_pada timestamptz
);
create index if not exists kabar_antrean_status on kabar_antrean (status, dibuat_pada);
create index if not exists kabar_antrean_dikirim on kabar_antrean (dikirim_pada);

do $$
declare t text;
begin
  foreach t in array array['push_langganan', 'kabar_pref', 'kabar_ular', 'kabar_antrean'] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon, authenticated', t);
    execute format('grant all on %I to service_role', t);
  end loop;
end $$;

-- Ular yang sudah ada saat migrasi ini dijalankan dianggap sudah dikabarkan: tidak ikut kiriman pertama.
insert into kabar_ular (snake_id) select id from snakes on conflict do nothing;
