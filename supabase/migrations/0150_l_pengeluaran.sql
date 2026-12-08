-- Kelompok L: pengeluaran operasional (PRD hal. 20). Tabel, RLS (admin saja), dan bucket privat 'nota' sudah ada.
insert into expense_categories (nama, urutan) values
  ('Pakan', 1), ('Perlengkapan & kandang', 2), ('Listrik & utilitas', 3),
  ('Iklan & promosi', 4), ('Perawatan & obat', 5), ('Lain-lain', 6)
on conflict (nama) do nothing;

-- Ular yang dihapus tidak boleh tertahan oleh catatan pengeluarannya.
alter table expenses drop constraint if exists expenses_snake_id_fkey;
alter table expenses add constraint expenses_snake_id_fkey foreign key (snake_id) references snakes(id) on delete set null;

alter table expenses drop constraint if exists expenses_nominal_positif;
alter table expenses add constraint expenses_nominal_positif check (nominal > 0);
create index if not exists expenses_tanggal_idx on expenses (tanggal);
