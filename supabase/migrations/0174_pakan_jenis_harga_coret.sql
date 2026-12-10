-- Jenis pakan (frozen dan/atau live) dan harga coret (harga lama yang dicoret di web, hanya tampilan).
-- Keduanya opsional. Yang dibayar pembeli tetap kolom `harga`.
-- WAJIB dijalankan SEBELUM kode yang memakainya tayang (tanpa kolom ini, menyimpan ular gagal).

alter table snakes
  add column pakan_jenis text[] not null default '{}',
  add column harga_coret integer;

alter table snakes
  add constraint pakan_jenis_sah check (pakan_jenis <@ array['frozen', 'live']),
  add constraint harga_coret_lebih_besar check (harga_coret > harga);

-- view publik: kolom baru ditambahkan di ujung (hak akses view tetap)
create or replace view snakes_public with (security_invoker = false) as
  select id, slug, nama, morph, het_info, jenis_kelamin, usia, berat_gram, berat_diukur_pada, harga,
         status_dasar, unggulan_urutan, po_estimasi, asal, garansi, status_makan, deskripsi, dibuat_pada,
         tanggal_lahir, parent_betina, parent_jantan, pakan, minus_info, po_estimasi_tanggal,
         pakan_jenis, harga_coret
  from snakes where tampil = true;
