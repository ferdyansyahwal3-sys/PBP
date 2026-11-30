-- PBP · Fase 0 · skema (PRD §6). Aman diulang dari nol: jalankan 0001 → 0004 pada database kosong.

create type status_dasar as enum ('tersedia','po');
create type tipe_order as enum ('order','booking','po');
create type status_order as enum ('menunggu_pembayaran','menunggu_konfirmasi','dibayar','dikemas','dikirim','selesai','batal','kedaluwarsa','retur');
create type jenis_payment as enum ('penuh','dp','pelunasan');
create type status_payment as enum ('menunggu','acc','ditolak');
create type jenis_event as enum ('dibuat','bukti_masuk','acc','ditolak','dikemas','dikirim','selesai','batal','kedaluwarsa','retur','refund');

create table snakes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nama text not null,
  morph text not null,
  het_info text,
  jenis_kelamin text not null check (jenis_kelamin in ('Jantan','Betina','Belum diketahui')),
  usia text,
  berat_gram integer not null check (berat_gram > 0),
  berat_diukur_pada date,
  harga integer not null check (harga >= 0),
  status_dasar status_dasar not null default 'tersedia',
  tampil boolean not null default true,
  unggulan_urutan smallint check (unggulan_urutan between 1 and 3),
  po_estimasi text,
  asal text check (asal in ('CB','WC')),
  garansi text,
  status_makan text,
  deskripsi text,
  catatan_internal text,   -- hanya admin
  modal integer,           -- hanya admin
  dibuat_pada timestamptz not null default now(),
  constraint po_wajib_estimasi check (status_dasar <> 'po' or po_estimasi is not null)
);
-- satu nomor unggulan hanya untuk satu ular
create unique index snakes_unggulan_unik on snakes (unggulan_urutan) where unggulan_urutan is not null;
create index snakes_tampil_idx on snakes (tampil, dibuat_pada desc);

create table snake_media (
  id uuid primary key default gen_random_uuid(),
  snake_id uuid not null references snakes(id) on delete cascade,
  tipe text not null check (tipe in ('foto','video')),
  url text not null,
  poster_url text,
  urutan integer not null default 0
);
create index snake_media_snake_idx on snake_media (snake_id, urutan);

create table regions (
  kode text primary key,
  provinsi text not null unique,
  pulau text not null check (pulau in ('jawa','luar_jawa'))
);

create table shipping_rates (
  jenis text not null check (jenis in ('provinsi','kelompok')),
  kunci text not null,
  tarif_per_kg integer not null check (tarif_per_kg >= 0),
  primary key (jenis, kunci)
);

create table settings (
  id smallint primary key default 1 check (id = 1),
  rekening_list jsonb not null default '[]',
  wa text not null default '6282241834495',
  pesan_wa_default text not null default 'Halo Presiden Ball Phyton, saya mau tanya.',
  instagram text,
  tiktok text,
  ongkir_mode text not null default 'kelompok' check (ongkir_mode in ('provinsi','kelompok')),
  dp_opsi jsonb not null default '[30,40,50,60,70,80,90]',
  po_dp_persen smallint not null default 50,
  biaya_makan_mingguan integer not null default 15000,
  booking_maks_hari smallint not null default 35,
  tahan_jam smallint not null default 24,
  tema_tampilan text not null default 'konsep3' check (tema_tampilan in ('konsep3','konsep4'))
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique,
  snake_id uuid not null references snakes(id),
  tipe tipe_order not null,
  status status_order not null default 'menunggu_pembayaran',
  nama text not null, hp text not null, email text,
  alamat text not null, kota text not null, kode_pos text not null,
  wilayah_mode text, wilayah_kunci text,
  harga integer not null,
  berat_gram_snapshot integer, tarif_snapshot integer, ongkir integer,
  dp_persen smallint, dp_nominal integer,
  biaya_makan integer,
  total integer not null,
  batas_bayar timestamptz,
  booking_mulai timestamptz, booking_batas timestamptz,
  token_tagihan text unique, token_tagihan_dibuat timestamptz,
  kurir text, no_resi text, ongkir_aktual integer,
  refund_nominal integer, refund_pada timestamptz,
  retur_alasan text, retur_pada timestamptz,
  catatan_admin text,
  dibuat_pada timestamptz not null default now()
);
create index orders_snake_idx on orders (snake_id, status);

create table order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  jenis jenis_event not null,
  catatan text,
  dibuat_pada timestamptz not null default now()
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  jenis jenis_payment not null,
  nominal integer not null,
  bukti_path text,
  status status_payment not null default 'menunggu',
  alasan_tolak text,
  rekening_tujuan text,
  dikonfirmasi_pada timestamptz
);

create table genes (
  id uuid primary key default gen_random_uuid(),
  nama text not null unique,
  tipe_pewarisan text not null,
  kompleks_alel text, super_form text,
  lethal boolean not null default false,
  catatan_risiko text, sumber text
);
create table pairing_rules (
  id uuid primary key default gen_random_uuid(),
  gen_a uuid references genes(id), gen_b uuid references genes(id),
  hasil jsonb, catatan text
);
create table ai_cache (
  morph_hash text primary key, hasil text not null,
  dibuat_pada timestamptz not null default now(), jumlah_pakai integer not null default 1
);
create table content (
  kunci text primary key, isi jsonb not null, diubah_pada timestamptz not null default now()
);
create table faqs (
  id uuid primary key default gen_random_uuid(),
  pertanyaan text not null, jawaban text not null, kategori text,
  tampil_beranda boolean not null default false, urutan integer not null default 0
);
create table expense_categories (
  id uuid primary key default gen_random_uuid(), nama text not null unique, urutan integer not null default 0
);
create table expenses (
  id uuid primary key default gen_random_uuid(),
  tanggal date not null, kategori_id uuid references expense_categories(id),
  nominal integer not null, catatan text, nota_path text,
  snake_id uuid references snakes(id), dibuat_pada timestamptz not null default now()
);
create table testimonials (
  id uuid primary key default gen_random_uuid(),
  nama text not null, isi text, foto_url text, kota text,
  urutan integer not null default 0, tampil boolean not null default true
);

-- View publik: hanya ular yang tampil, tanpa catatan_internal dan modal (PRD §7).
create view snakes_public with (security_invoker = false) as
  select id, slug, nama, morph, het_info, jenis_kelamin, usia, berat_gram, berat_diukur_pada, harga,
         status_dasar, unggulan_urutan, po_estimasi, asal, garansi, status_makan, deskripsi, dibuat_pada
  from snakes where tampil = true;

-- View publik settings: tanpa kolom sensitif lain di luar yang perlu pembeli.
create view settings_public with (security_invoker = false) as
  select wa, pesan_wa_default, instagram, tiktok, ongkir_mode, dp_opsi, po_dp_persen,
         biaya_makan_mingguan, booking_maks_hari, tahan_jam, tema_tampilan, rekening_list
  from settings;
