-- Perbaikan: policy anon_baca_media (0002) membaca tabel `snakes`, padahal anon tidak punya hak di sana,
-- sehingga pengunjung ditolak membaca snake_media dan tidak ada foto yang tampil. Cek lewat view publik.
drop policy if exists "anon_baca_media" on snake_media;
create policy "anon_baca_media" on snake_media for select to anon
  using (exists (select 1 from snakes_public s where s.id = snake_media.snake_id));
