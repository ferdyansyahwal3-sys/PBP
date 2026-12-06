-- PBP · Revisi 1 D2 (S2a/S2b ongkir per pulau, S3 tambah ongkir). Rekening tanpa batas (S5) tidak perlu skema: jsonb.
-- Aman dijalankan ulang.

-- 1. Ongkir per pulau: 7 kelompok menggantikan mode provinsi dan Jawa/Luar Jawa.
alter table regions drop constraint if exists regions_pulau_check;
update regions set pulau = case
  when kode::int between 11 and 21 then 'sumatra'
  when kode::int between 31 and 36 then 'jawa'
  when kode::int between 51 and 53 then 'bali_nusa_tenggara'
  when kode::int between 61 and 65 then 'kalimantan'
  when kode::int between 71 and 76 then 'sulawesi'
  when kode::int between 81 and 82 then 'maluku'
  else 'papua' end;
alter table regions add constraint regions_pulau_check
  check (pulau in ('sumatra','jawa','kalimantan','sulawesi','bali_nusa_tenggara','maluku','papua'));

-- Tarif lama (provinsi / kelompok) dibuang; admin mengisi tarif tiap pulau di Pengaturan.
alter table shipping_rates drop constraint if exists shipping_rates_jenis_check;
delete from shipping_rates where jenis <> 'pulau';
alter table shipping_rates add constraint shipping_rates_jenis_check check (jenis in ('pulau','provinsi','kelompok'));

alter table settings drop constraint if exists settings_ongkir_mode_check;
alter table settings alter column ongkir_mode set default 'pulau';
update settings set ongkir_mode = 'pulau';
alter table settings add constraint settings_ongkir_mode_check check (ongkir_mode in ('pulau','provinsi','kelompok'));

-- 2. Tambah ongkir setelah pembayaran berhasil (mis. sehari sampai / ONS). Dibayar lewat link sendiri dengan bukti sendiri.
create table if not exists ongkir_tambahan (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  nominal integer not null check (nominal > 0),
  catatan text not null default '',
  token text not null unique,
  status text not null default 'menunggu_bayar' check (status in ('menunggu_bayar','menunggu_konfirmasi','acc','dibatalkan')),
  bukti_path text,
  rekening_tujuan text,
  alasan_tolak text,
  dikonfirmasi_pada timestamptz,
  dibuat_pada timestamptz not null default now()
);
create index if not exists ongkir_tambahan_order_idx on ongkir_tambahan (order_id);
alter table ongkir_tambahan enable row level security;
revoke all on ongkir_tambahan from anon;
-- Pembeli tidak membaca langsung: semua lewat server (service_role). Admin penuh.
create policy "admin_semua" on ongkir_tambahan for all to authenticated
  using ((select adalah_admin())) with check ((select adalah_admin()));
