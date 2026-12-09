-- PBP · Revisi 2: ongkir per pulau jadi 8 pulau (Bali dan Nusa Tenggara dipisah). Aman dijalankan ulang.
-- Tarif lama "bali_nusa_tenggara" yang sudah diisi admin disalin ke Bali dan Nusa Tenggara, lalu baris lamanya dibuang.
alter table regions drop constraint if exists regions_pulau_check;
update regions set pulau = 'bali' where kode = '51';
update regions set pulau = 'nusa_tenggara' where kode in ('52','53');
alter table regions add constraint regions_pulau_check
  check (pulau in ('sumatra','jawa','kalimantan','sulawesi','bali','nusa_tenggara','maluku','papua'));

insert into shipping_rates (jenis, kunci, tarif_per_kg)
  select jenis, k, tarif_per_kg from shipping_rates, unnest(array['bali','nusa_tenggara']) as k
  where jenis = 'pulau' and kunci = 'bali_nusa_tenggara'
  on conflict do nothing;
delete from shipping_rates where jenis = 'pulau' and kunci = 'bali_nusa_tenggara';
