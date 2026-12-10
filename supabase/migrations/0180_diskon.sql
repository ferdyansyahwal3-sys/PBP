-- PBP · Kode diskon (permintaan Ferdy 2026-12-10). Potongan rupiah dari harga ular, berlaku untuk order, booking, dan PO.
-- orders.harga menyimpan harga SETELAH potongan (DP, tagihan, refund, keuangan otomatis ikut); orders.diskon = potongannya.
create table if not exists discount_codes (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique check (kode ~ '^[A-Z0-9]{3,20}$'),
  potongan integer not null check (potongan > 0),
  mulai date not null,
  selesai date not null,
  kuota integer not null check (kuota > 0),
  aktif boolean not null default true,
  dibuat_pada timestamptz not null default now(),
  check (selesai >= mulai)
);
alter table discount_codes enable row level security;
revoke all on discount_codes from anon;
drop policy if exists "admin_semua" on discount_codes;
create policy "admin_semua" on discount_codes for all to authenticated using ((select adalah_admin())) with check ((select adalah_admin()));
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant all on discount_codes to service_role;
  end if;
end $$;

alter table orders add column if not exists diskon_id uuid references discount_codes(id) on delete set null;
alter table orders add column if not exists kode_diskon text;
alter table orders add column if not exists diskon integer not null default 0;
create index if not exists orders_diskon_idx on orders (diskon_id) where diskon_id is not null;

-- Sama dengan 0005, ditambah pengecekan kode diskon di dalam kunci yang sama supaya jumlah pemakaian tidak jebol.
-- Pemakaian = pesanan yang tidak batal/kedaluwarsa, jadi kuota kembali sendiri tanpa penghitung terpisah.
create or replace function a_buat_transaksi(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  s snakes%rowtype;
  d discount_codes%rowtype;
  v_tipe tipe_order := (p->>'tipe')::tipe_order;
  v_hp text := p->>'hp';
  v_ip text := nullif(p->>'ip_hash','');
  v_maks int := coalesce((p->>'maks_menunggu')::int, 2);
  v_diskon_id uuid := nullif(p->>'diskon_id','')::uuid;
  v_diskon int := 0;
  v_id uuid;
begin
  -- kunci penasihat dulu (urutan tetap: hp, ip, ular) supaya anti-iseng tidak bocor oleh permintaan paralel dan tanpa deadlock
  perform pg_advisory_xact_lock(hashtext('a_hp:' || v_hp));
  if v_ip is not null then perform pg_advisory_xact_lock(hashtext('a_ip:' || v_ip)); end if;

  select * into s from snakes where id = (p->>'snake_id')::uuid for update;
  if not found or not s.tampil then return jsonb_build_object('ok', false, 'galat', 'tidak_ada'); end if;
  if (v_tipe = 'po' and s.status_dasar <> 'po') or (v_tipe <> 'po' and s.status_dasar <> 'tersedia') then
    return jsonb_build_object('ok', false, 'galat', 'tidak_tersedia');
  end if;

  perform a_sapu_kedaluwarsa(s.id);

  if exists (select 1 from orders where snake_id = s.id and status not in ('batal','kedaluwarsa') and not kembali_ke_katalog) then
    return jsonb_build_object('ok', false, 'galat', 'tidak_tersedia');
  end if;

  perform a_sapu_kedaluwarsa(null);
  if (select count(*) from orders where status = 'menunggu_pembayaran' and hp = v_hp) >= v_maks
     or (v_ip is not null and (select count(*) from orders where status = 'menunggu_pembayaran' and ip_hash = v_ip) >= v_maks) then
    return jsonb_build_object('ok', false, 'galat', 'batas_iseng');
  end if;

  if v_diskon_id is not null then
    select * into d from discount_codes where id = v_diskon_id for update;
    if not found or not d.aktif
       or (now() at time zone 'Asia/Jakarta')::date not between d.mulai and d.selesai
       or d.potongan <> (p->>'diskon')::int or d.potongan >= s.harga
       or (select count(*) from orders where diskon_id = d.id and status not in ('batal','kedaluwarsa')) >= d.kuota then
      return jsonb_build_object('ok', false, 'galat', 'diskon');
    end if;
    v_diskon := d.potongan;
  end if;

  insert into orders (kode, snake_id, tipe, nama, hp, email, alamat, kota, kode_pos, wilayah_mode, wilayah_kunci,
                      harga, berat_gram_snapshot, tarif_snapshot, ongkir, dp_persen, dp_nominal, total, batas_bayar, ip_hash,
                      diskon_id, kode_diskon, diskon)
  values (p->>'kode', s.id, v_tipe, p->>'nama', v_hp, nullif(p->>'email',''), p->>'alamat', p->>'kota', p->>'kode_pos',
          p->>'wilayah_mode', p->>'wilayah_kunci', s.harga - v_diskon, s.berat_gram, (p->>'tarif')::int, (p->>'ongkir')::int,
          (p->>'dp_persen')::smallint, (p->>'dp_nominal')::int, (p->>'total')::int, (p->>'batas_bayar')::timestamptz, v_ip,
          v_diskon_id, d.kode, v_diskon)
  returning id into v_id;
  insert into order_events (order_id, jenis, catatan) values (v_id, 'dibuat', 'Pesanan dibuat, menunggu pembayaran');
  return jsonb_build_object('ok', true, 'id', v_id, 'kode', p->>'kode');
end $$;

revoke all on function a_buat_transaksi(jsonb) from public, anon, authenticated;
