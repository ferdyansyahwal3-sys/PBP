-- PBP · Pembersih berkas yatim bucket `media`.
-- a_media_dipakai(nama[]) mengembalikan nama-nama berkas yang DISEBUT di data mana pun: seluruh isi setiap tabel di
-- skema public (kolom apa pun, termasuk jsonb foto induk/pengaturan/testimoni/konten) dan metadata akun Auth.
-- Sengaja luas dan berbasis pencocokan teks: berkas dianggap dipakai bila ada SATU saja yang menyebut namanya,
-- jadi kolom baru di masa depan otomatis ikut terlindungi. Hanya admin (atau service_role) yang boleh memanggil.
-- Penghapusan berkas tetap lewat Storage API di server (SQL langsung ke storage.objects ditolak Supabase).
create or replace function a_media_dipakai(p_nama text[]) returns text[]
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  r record;
  teks text;
  hasil text[] := '{}';
begin
  if not (adalah_admin() or coalesce(auth.role(), '') = 'service_role') then
    raise exception 'tidak diizinkan' using errcode = '42501';
  end if;
  if p_nama is null or cardinality(p_nama) = 0 then return hasil; end if;
  for r in
    select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p')
  loop
    execute format('select coalesce(string_agg(t::text, E''\n''), '''') from public.%I t', r.relname) into teks;
    hasil := hasil || coalesce((select array_agg(n) from unnest(p_nama) n where position(n in teks) > 0), '{}');
  end loop;
  select coalesce(string_agg(coalesce(raw_user_meta_data::text, '') || ' ' || coalesce(raw_app_meta_data::text, ''), E'\n'), '')
    into teks from auth.users;
  hasil := hasil || coalesce((select array_agg(n) from unnest(p_nama) n where position(n in teks) > 0), '{}');
  return (select coalesce(array_agg(distinct x), '{}') from unnest(hasil) x);
end $$;
revoke all on function a_media_dipakai(text[]) from public, anon;
grant execute on function a_media_dipakai(text[]) to authenticated, service_role;
