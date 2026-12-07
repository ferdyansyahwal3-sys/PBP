-- PBP · Revisi 1 F (S4): biaya makan booking dihitung dari foto makan owner (1 foto = 1 minggu, maks 5). Aman dijalankan ulang.
create table if not exists foto_makan (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  path text not null,
  keterangan text not null default '',
  dibuat_pada timestamptz not null default now()
);
create index if not exists foto_makan_order_idx on foto_makan (order_id, dibuat_pada);
alter table foto_makan enable row level security;
revoke all on foto_makan from anon;
-- Pembeli tidak membaca langsung: lewat server (service_role) yang mengecek akun pemilik. Admin penuh.
drop policy if exists "admin_semua" on foto_makan;
create policy "admin_semua" on foto_makan for all to authenticated
  using ((select adalah_admin())) with check ((select adalah_admin()));
grant select, insert, update, delete on foto_makan to authenticated, service_role;

-- Teks FAQ ikut aturan baru (hanya bila masih teks bawaan).
update faqs set jawaban = 'Masa booking maksimal 35 hari sejak DP dikonfirmasi. Selama ular menunggu, kami kirim foto setiap kali ular diberi makan ke akunmu. Satu foto dihitung 1 minggu dengan biaya Rp15.000, maksimal 5 minggu atau Rp75.000. Tanpa foto tidak ditagih. Biaya makan dibayar saat pelunasan.'
where pertanyaan = 'Berapa lama masa booking dan berapa biaya makannya?' and jawaban like '%hari ke-1 sampai 7%';
