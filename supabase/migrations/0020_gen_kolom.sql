-- PBP · kelompok B (kalkulator gen) · kolom tambahan tabel genes. Tabel lama tidak diubah isinya, hanya ditambah kolom.
-- Kolom lama dipertahankan: nama, tipe_pewarisan, kompleks_alel, super_form, lethal (boolean), catatan_risiko, sumber (teks).
-- lethal boolean tidak bisa menyimpan "tidak diketahui", jadi status sebenarnya ada di lethal_info.
alter table genes
  add column alias text[] not null default '{}',
  add column tipe_status text,
  add column tipe_pasti boolean not null default true,
  add column lokus text,
  add column sama_dengan text,
  add column allelic text[] not null default '{}',
  add column super_nama text,
  add column super_catatan text,
  add column super_sama_visual boolean not null default false,
  add column super_belum_pasti boolean not null default false,
  add column lethal_info text not null default 'tidak diketahui' check (lethal_info in ('ya', 'tidak', 'tidak diketahui')),
  add column masalah_kesehatan text,
  add column ciri_visual text,
  add column catatan text,
  add column konflik text[] not null default '{}',
  add column status_data text not null default 'cek' check (status_data in ('ok', 'cek')),
  add column sumber_list jsonb not null default '[]';

-- pairing_rules.hasil (jsonb) memuat {nama, risiko:{tingkat,efek,belumPasti,sumber}, sumber}. gen_a = gen_b berarti homozigot.
-- Satu aturan per pasangan alel (urutan tidak berpengaruh).
create unique index pairing_rules_pasangan on pairing_rules (least(gen_a, gen_b), greatest(gen_a, gen_b));
