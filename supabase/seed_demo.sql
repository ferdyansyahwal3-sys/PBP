-- DEMO SAJA (data palsu + foto Wikimedia di public/mock/foto). WAJIB dibuang sebelum tayang (lihat _state.md).
-- Jalankan setelah 0004_seed.sql. Dihasilkan oleh scripts/gen-demo-sql.mjs dari supabase/demo-snakes.json.
insert into snakes (id,slug,nama,morph,het_info,jenis_kelamin,usia,berat_gram,harga,status_dasar,tampil,unggulan_urutan,po_estimasi,asal,garansi,status_makan,deskripsi,dibuat_pada) values
  ('00000000-0000-4000-8000-000000000001','mojave-pastel','Mojave Pastel','Mojave Pastel',null,'Betina','6 bulan',650,2750000,'tersedia',true,1,null,'CB','Garansi hidup 7 hari','Makan tikus kecil, lancar','Mojave Pastel betina. Data contoh untuk demo, bukan stok asli.',now() - interval '0 days'),
  ('00000000-0000-4000-8000-000000000002','lavender-albino','Lavender Albino','Lavender Albino',null,'Jantan','5 bulan',480,3500000,'tersedia',true,2,null,'CB','Garansi hidup 7 hari','Makan tikus fuzzy, lancar','Lavender Albino jantan. Data contoh untuk demo, bukan stok asli.',now() - interval '1 days'),
  ('00000000-0000-4000-8000-000000000003','killer-bee','Killer Bee','Killer Bee',null,'Jantan','10 bulan',900,2200000,'tersedia',true,3,null,'CB','Garansi hidup 7 hari','Makan rutin','Killer Bee jantan. Data contoh untuk demo, bukan stok asli.',now() - interval '2 days'),
  ('00000000-0000-4000-8000-000000000004','butter-champagne-disembunyikan','Butter Champagne (disembunyikan)','Butter Champagne',null,'Betina','8 bulan',720,1850000,'tersedia',false,null,null,'CB','Garansi hidup 7 hari','Makan rutin','Butter Champagne betina. Data contoh untuk demo, bukan stok asli.',now() - interval '3 days'),
  ('00000000-0000-4000-8000-000000000005','citrus-bumblebee','Citrus Bumblebee','Citrus Bumblebee',null,'Jantan','4 bulan',410,1250000,'tersedia',true,null,null,'CB','Garansi hidup 7 hari','Makan tikus fuzzy','Citrus Bumblebee jantan. Data contoh untuk demo, bukan stok asli.',now() - interval '4 days'),
  ('00000000-0000-4000-8000-000000000006','black-pastel','Black Pastel','Black Pastel',null,'Jantan','1 tahun',1100,950000,'tersedia',true,null,null,'CB','Garansi hidup 7 hari','Makan rutin','Black Pastel jantan. Data contoh untuk demo, bukan stok asli.',now() - interval '5 days'),
  ('00000000-0000-4000-8000-000000000007','albino','Albino','Albino',null,'Betina','7 bulan',580,1450000,'tersedia',true,null,null,'CB','Garansi hidup 7 hari','Makan rutin','Albino betina. Data contoh untuk demo, bukan stok asli.',now() - interval '6 days'),
  ('00000000-0000-4000-8000-000000000008','piebald','Piebald','Piebald',null,'Jantan','Baru menetas',350,4200000,'po',true,null,'Januari','CB','Garansi hidup 7 hari','Belum makan sendiri','Piebald jantan. Data contoh untuk demo, bukan stok asli.',now() - interval '7 days'),
  ('00000000-0000-4000-8000-000000000009','spider','Spider','Spider',null,'Betina','6 bulan',520,1100000,'tersedia',true,null,null,'CB','Garansi hidup 7 hari','Makan rutin','Spider betina. Data contoh untuk demo, bukan stok asli.',now() - interval '8 days'),
  ('00000000-0000-4000-8000-000000000010','woma','Woma','Woma',null,'Jantan','8 bulan',630,2900000,'po',true,null,'Januari','CB','Garansi hidup 7 hari','Makan rutin','Woma jantan. Data contoh untuk demo, bukan stok asli.',now() - interval '9 days'),
  ('00000000-0000-4000-8000-000000000011','orange-ghost-hypo','Orange Ghost Hypo','Orange Ghost Hypo',null,'Betina','5 bulan',460,1750000,'tersedia',true,null,null,'CB','Garansi hidup 7 hari','Makan tikus fuzzy','Orange Ghost Hypo betina. Data contoh untuk demo, bukan stok asli.',now() - interval '10 days'),
  ('00000000-0000-4000-8000-000000000012','lesser-platinum-black-back','Lesser Platinum Black Back','Lesser Platinum Black Back',null,'Jantan','9 bulan',780,2050000,'tersedia',true,null,null,'CB','Garansi hidup 7 hari','Makan rutin','Lesser Platinum Black Back jantan. Data contoh untuk demo, bukan stok asli.',now() - interval '11 days'),
  ('00000000-0000-4000-8000-000000000013','pastel','Pastel','Pastel',null,'Betina','Hatchling',120,650000,'tersedia',true,null,null,'CB','Garansi hidup 7 hari','Belum makan sendiri','Pastel betina. Data contoh untuk demo, bukan stok asli.',now() - interval '12 days'),
  ('00000000-0000-4000-8000-000000000014','mojave','Mojave','Mojave',null,'Jantan','3 bulan',300,850000,'tersedia',true,null,null,'CB','Garansi hidup 7 hari','Makan tikus fuzzy','Mojave jantan. Data contoh untuk demo, bukan stok asli.',now() - interval '13 days')
on conflict (id) do nothing;

insert into snake_media (snake_id,tipe,url,urutan) values
  ('00000000-0000-4000-8000-000000000001','foto','/mock/foto/mochi-ball-python.jpg',0),
  ('00000000-0000-4000-8000-000000000001','foto','/mock/foto/python-regius-pastel.jpg',1),
  ('00000000-0000-4000-8000-000000000001','foto','/mock/foto/hatchling-pastel-ball-python.jpg',2),
  ('00000000-0000-4000-8000-000000000001','foto','/mock/foto/juvenilemojaveballpython.jpg',3),
  ('00000000-0000-4000-8000-000000000002','foto','/mock/foto/lavender-albino-ball-python.jpg',0),
  ('00000000-0000-4000-8000-000000000002','foto','/mock/foto/albino-ball-python.jpg',1),
  ('00000000-0000-4000-8000-000000000002','foto','/mock/foto/lesser-and-lesser-axanthic-ball-python.jpg',2),
  ('00000000-0000-4000-8000-000000000003','foto','/mock/foto/killer-bee-ball-python-snake.jpg',0),
  ('00000000-0000-4000-8000-000000000003','foto','/mock/foto/citrus-bumblebee-ball-python.jpg',1),
  ('00000000-0000-4000-8000-000000000003','foto','/mock/foto/python-regius-hypomelanistic.jpg',2),
  ('00000000-0000-4000-8000-000000000003','foto','/mock/foto/woma-morph-ball-python.jpg',3),
  ('00000000-0000-4000-8000-000000000004','foto','/mock/foto/butter-champagne-ball-python-at-pinellas.jpg',0),
  ('00000000-0000-4000-8000-000000000005','foto','/mock/foto/citrus-bumblebee-ball-python.jpg',0),
  ('00000000-0000-4000-8000-000000000006','foto','/mock/foto/black-pastel-ball-python.jpg',0),
  ('00000000-0000-4000-8000-000000000007','foto','/mock/foto/albino-ball-python.jpg',0),
  ('00000000-0000-4000-8000-000000000008','foto','/foto/ular-07.jpg',0),
  ('00000000-0000-4000-8000-000000000008','foto','/foto/ular-01.jpg',1),
  ('00000000-0000-4000-8000-000000000009','foto','/mock/foto/spider-morph-ball-python.jpg',0),
  ('00000000-0000-4000-8000-000000000010','foto','/mock/foto/woma-morph-ball-python.jpg',0),
  ('00000000-0000-4000-8000-000000000011','foto','/mock/foto/orange-ghost-hypomelanistic-ball-python.jpg',0),
  ('00000000-0000-4000-8000-000000000012','foto','/mock/foto/lesser-platinum-black-back-ball-python.jpg',0),
  ('00000000-0000-4000-8000-000000000013','foto','/mock/foto/hatchling-pastel-ball-python.jpg',0),
  ('00000000-0000-4000-8000-000000000014','foto','/mock/foto/juvenilemojaveballpython.jpg',0);

-- Hapus demo: delete from snakes where id::text like '00000000-0000-4000-8000-%';
