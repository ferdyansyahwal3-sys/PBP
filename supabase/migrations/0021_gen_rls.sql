-- PBP · kelompok B · kalkulator gen dipakai pembeli (anon), jadi dataset gen boleh DIBACA publik.
-- Menulis tetap hanya admin lewat policy "admin_semua" di 0002.
create policy "anon_baca_gen" on genes for select to anon using (true);
create policy "anon_baca_aturan_gen" on pairing_rules for select to anon using (true);
grant select on genes, pairing_rules to anon;
