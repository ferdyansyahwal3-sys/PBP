-- Revisi 1 kelompok B: tanggal lahir, parent, pakan (ASF/Rat/Mencit, maks 2 per kategori; PRD v0.13), minus, estimasi PO bertanggal.
-- Kolom lama usia / status_makan dibiarkan (data lama), tidak dipakai lagi. po_estimasi tetap diisi: teks turunan dari po_estimasi_tanggal.

alter table snakes
  add column tanggal_lahir date,
  add column parent_betina jsonb,
  add column parent_jantan jsonb not null default '[]'::jsonb,
  add column pakan jsonb not null default '{"asf":[],"rat":[],"mencit":[]}'::jsonb,
  add column minus_info text,
  add column po_estimasi_tanggal date;

alter table snakes
  add constraint parent_betina_objek check (parent_betina is null or (jsonb_typeof(parent_betina) = 'object' and parent_betina ? 'nama')),
  add constraint parent_jantan_maks2 check (case when jsonb_typeof(parent_jantan) = 'array' then jsonb_array_length(parent_jantan) <= 2 else false end),
  add constraint pakan_sah check (
    pakan ?& array['asf','rat','mencit']
    and case when jsonb_typeof(pakan->'asf') = 'array' then jsonb_array_length(pakan->'asf') <= 2 else false end
    and case when jsonb_typeof(pakan->'rat') = 'array' then jsonb_array_length(pakan->'rat') <= 2 else false end
    and case when jsonb_typeof(pakan->'mencit') = 'array' then jsonb_array_length(pakan->'mencit') <= 2 else false end
    and pakan->'asf' <@ '["Pinkies","Pinkbul","Sapih","Jumper","Small","Medium","Dewasa","Afkir"]'::jsonb
    and pakan->'rat' <@ '["Pinkies","Pinkbul","Sapih","Jumper","Small","Medium","Dewasa","Afkir"]'::jsonb
    and pakan->'mencit' <@ '["Pinkies","Pinkbul","Jumper","Small","Medium","Dewasa","Afkir"]'::jsonb
  );

-- view publik: kolom baru ditambahkan di ujung (hak akses view tetap)
create or replace view snakes_public with (security_invoker = false) as
  select id, slug, nama, morph, het_info, jenis_kelamin, usia, berat_gram, berat_diukur_pada, harga,
         status_dasar, unggulan_urutan, po_estimasi, asal, garansi, status_makan, deskripsi, dibuat_pada,
         tanggal_lahir, parent_betina, parent_jantan, pakan, minus_info, po_estimasi_tanggal
  from snakes where tampil = true;
