-- PBP · Kelompok A (Transaksi) · kolom tambahan + RPC penguncian ular (PRD §5.2).
alter table orders add column if not exists ip_hash text;
alter table orders add column if not exists kembali_ke_katalog boolean not null default false;
alter table payments add column if not exists dibuat_pada timestamptz not null default now();
create index if not exists orders_hp_idx on orders (hp, status);
create index if not exists orders_iphash_idx on orders (ip_hash, status);
create index if not exists payments_order_idx on payments (order_id);

-- Menandai kedaluwarsa (salinan kolom status; aturan sebenarnya ada di lib/hitung/status.ts, ini hanya penjaga di sisi DB).
--  · menunggu pembayaran lewat batas bayar
--  · booking dengan DP di-acc lewat batas booking tanpa pelunasan (acc maupun menunggu)
create or replace function a_sapu_kedaluwarsa(p_snake uuid default null) returns integer
language plpgsql security definer set search_path = public as $$
declare n integer := 0; r record;
begin
  for r in
    select o.id, o.status,
      case when o.status = 'menunggu_pembayaran' then 'Batas bayar terlewat'
           else 'Masa booking berakhir tanpa pelunasan' end as alasan
    from orders o
    where (p_snake is null or o.snake_id = p_snake)
      and (
        (o.status = 'menunggu_pembayaran' and o.batas_bayar is not null and o.batas_bayar <= now()
          and not exists (select 1 from payments p where p.order_id = o.id and p.status in ('menunggu','acc')))
        or
        (o.status = 'dibayar' and o.tipe = 'booking' and o.booking_batas is not null and o.booking_batas <= now()
          and not exists (select 1 from payments p where p.order_id = o.id and (p.status = 'menunggu'
              or (p.status = 'acc' and p.jenis in ('penuh','pelunasan')))))
      )
    for update of o
  loop
    update orders set status = 'kedaluwarsa' where id = r.id;
    insert into order_events (order_id, jenis, catatan) values (r.id, 'kedaluwarsa', r.alasan);
    n := n + 1;
  end loop;
  return n;
end $$;

-- Pembuatan transaksi: SATU-SATUNYA pintu. Row lock pada ular, kedaluwarsakan yang lewat batas, cek ular bebas,
-- anti-iseng (maks p_maks_menunggu per HP dan per IP), baru insert. Semua angka dihitung server (lib/hitung).
create or replace function a_buat_transaksi(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  s snakes%rowtype;
  v_tipe tipe_order := (p->>'tipe')::tipe_order;
  v_hp text := p->>'hp';
  v_ip text := nullif(p->>'ip_hash','');
  v_maks int := coalesce((p->>'maks_menunggu')::int, 2);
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

  insert into orders (kode, snake_id, tipe, nama, hp, email, alamat, kota, kode_pos, wilayah_mode, wilayah_kunci,
                      harga, berat_gram_snapshot, tarif_snapshot, ongkir, dp_persen, dp_nominal, total, batas_bayar, ip_hash)
  values (p->>'kode', s.id, v_tipe, p->>'nama', v_hp, nullif(p->>'email',''), p->>'alamat', p->>'kota', p->>'kode_pos',
          p->>'wilayah_mode', p->>'wilayah_kunci', s.harga, s.berat_gram, (p->>'tarif')::int, (p->>'ongkir')::int,
          (p->>'dp_persen')::smallint, (p->>'dp_nominal')::int, (p->>'total')::int, (p->>'batas_bayar')::timestamptz, v_ip)
  returning id into v_id;
  insert into order_events (order_id, jenis, catatan) values (v_id, 'dibuat', 'Pesanan dibuat, menunggu pembayaran');
  return jsonb_build_object('ok', true, 'id', v_id, 'kode', p->>'kode');
end $$;

-- Hanya server (service_role) yang boleh memanggil; anon/authenticated tidak.
revoke all on function a_sapu_kedaluwarsa(uuid), a_buat_transaksi(jsonb) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function a_sapu_kedaluwarsa(uuid), a_buat_transaksi(jsonb) to service_role;
  end if;
end $$;
