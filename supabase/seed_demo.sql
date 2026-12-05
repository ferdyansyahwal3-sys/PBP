-- DEMO SAJA (data palsu + foto Wikimedia di public/mock/foto). WAJIB dibuang sebelum tayang (lihat _state.md).
-- Jalankan setelah SEMUA migrasi. Dihasilkan oleh scripts/gen-demo-sql.mjs dari supabase/demo-snakes.json.
insert into snakes (id,slug,nama,morph,het_info,jenis_kelamin,berat_gram,harga,status_dasar,tampil,unggulan_urutan,po_estimasi,asal,garansi,deskripsi,tanggal_lahir,parent_betina,parent_jantan,pakan,minus_info,po_estimasi_tanggal,dibuat_pada) values
  ('00000000-0000-4000-8000-000000000001','mojave-pastel','Mojave Pastel','Mojave Pastel',null,'Betina',650,2750000,'tersedia',true,1,null,'CB',null,'Mojave Pastel betina. Data contoh untuk demo, bukan stok asli.','2026-06-06','{"nama":"Induk contoh A","morph":"Mojave","foto_url":"/foto/ular-05.jpg"}','[{"nama":"Pejantan contoh B","morph":"Pastel","foto_url":"/foto/ular-06.jpg"},{"nama":"Pejantan contoh C","morph":"Normal","foto_url":null}]','{"asf":["Jumper","Small"],"rat":[],"mencit":[]}',null,null,now() - interval '0 days'),
  ('00000000-0000-4000-8000-000000000002','lavender-albino','Lavender Albino','Lavender Albino',null,'Jantan',480,3500000,'tersedia',true,2,null,'CB',null,'Lavender Albino jantan. Data contoh untuk demo, bukan stok asli.','2026-07-05',null,'[]','{"asf":[],"rat":[],"mencit":["Jumper","Small"]}',null,null,now() - interval '1 days'),
  ('00000000-0000-4000-8000-000000000003','killer-bee','Killer Bee','Killer Bee',null,'Jantan',900,2200000,'tersedia',true,3,null,'CB',null,'Killer Bee jantan. Data contoh untuk demo, bukan stok asli.','2026-02-02',null,'[]','{"asf":["Medium"],"rat":["Small"],"mencit":["Dewasa"]}','Contoh keterangan minus: ada bekas sisik lecet kecil di dekat ekor.',null,now() - interval '2 days'),
  ('00000000-0000-4000-8000-000000000004','butter-champagne-disembunyikan','Butter Champagne (disembunyikan)','Butter Champagne',null,'Betina',720,1850000,'tersedia',false,null,null,'CB',null,'Butter Champagne betina. Data contoh untuk demo, bukan stok asli.','2026-04-03',null,'[]','{"asf":[],"rat":["Pinkbul","Sapih"],"mencit":[]}',null,null,now() - interval '3 days'),
  ('00000000-0000-4000-8000-000000000005','citrus-bumblebee','Citrus Bumblebee','Citrus Bumblebee',null,'Jantan',410,1250000,'tersedia',true,null,null,'CB',null,'Citrus Bumblebee jantan. Data contoh untuk demo, bukan stok asli.','2026-08-02',null,'[]','{"asf":["Jumper","Small"],"rat":[],"mencit":[]}',null,null,now() - interval '4 days'),
  ('00000000-0000-4000-8000-000000000006','black-pastel','Black Pastel','Black Pastel',null,'Jantan',1100,950000,'tersedia',true,null,null,'CB',null,'Black Pastel jantan. Data contoh untuk demo, bukan stok asli.','2025-12-01',null,'[]','{"asf":[],"rat":[],"mencit":["Jumper","Small"]}',null,null,now() - interval '5 days'),
  ('00000000-0000-4000-8000-000000000007','albino','Albino','Albino',null,'Betina',580,1450000,'tersedia',true,null,null,'CB',null,'Albino betina. Data contoh untuk demo, bukan stok asli.','2026-05-01',null,'[]','{"asf":["Medium"],"rat":["Small"],"mencit":["Dewasa"]}',null,null,now() - interval '6 days'),
  ('00000000-0000-4000-8000-000000000008','piebald','Piebald','Piebald',null,'Jantan',350,4200000,'po',true,null,'4 Februari 2027','CB',null,'Piebald jantan. Data contoh untuk demo, bukan stok asli.','2026-05-30',null,'[]','{"asf":[],"rat":["Pinkbul","Sapih"],"mencit":[]}',null,'2027-02-04',now() - interval '7 days'),
  ('00000000-0000-4000-8000-000000000009','spider','Spider','Spider',null,'Betina',520,1100000,'tersedia',true,null,null,'CB',null,'Spider betina. Data contoh untuk demo, bukan stok asli.','2026-05-29',null,'[]','{"asf":["Jumper","Small"],"rat":[],"mencit":[]}',null,null,now() - interval '8 days'),
  ('00000000-0000-4000-8000-000000000010','woma','Woma','Woma',null,'Jantan',630,2900000,'po',true,null,'10 Februari 2027','CB',null,'Woma jantan. Data contoh untuk demo, bukan stok asli.','2026-03-28',null,'[]','{"asf":[],"rat":[],"mencit":["Jumper","Small"]}',null,'2027-02-10',now() - interval '9 days'),
  ('00000000-0000-4000-8000-000000000011','orange-ghost-hypo','Orange Ghost Hypo','Orange Ghost Hypo',null,'Betina',460,1750000,'tersedia',true,null,null,'CB',null,'Orange Ghost Hypo betina. Data contoh untuk demo, bukan stok asli.','2026-06-26',null,'[]','{"asf":["Medium"],"rat":["Small"],"mencit":["Dewasa"]}',null,null,now() - interval '10 days'),
  ('00000000-0000-4000-8000-000000000012','lesser-platinum-black-back','Lesser Platinum Black Back','Lesser Platinum Black Back',null,'Jantan',780,2050000,'tersedia',true,null,null,'CB',null,'Lesser Platinum Black Back jantan. Data contoh untuk demo, bukan stok asli.','2026-02-24',null,'[]','{"asf":[],"rat":["Pinkbul","Sapih"],"mencit":[]}',null,null,now() - interval '11 days'),
  ('00000000-0000-4000-8000-000000000013','pastel','Pastel','Pastel',null,'Betina',120,650000,'tersedia',true,null,null,'CB',null,'Pastel betina. Data contoh untuk demo, bukan stok asli.','2026-05-25',null,'[]','{"asf":["Jumper","Small"],"rat":[],"mencit":[]}',null,null,now() - interval '12 days'),
  ('00000000-0000-4000-8000-000000000014','mojave','Mojave','Mojave',null,'Jantan',300,850000,'tersedia',true,null,null,'CB',null,'Mojave jantan. Data contoh untuk demo, bukan stok asli.','2026-08-23',null,'[]','{"asf":[],"rat":[],"mencit":["Jumper","Small"]}',null,null,now() - interval '13 days')
on conflict (id) do nothing;

insert into snake_media (snake_id,tipe,url,urutan) values
  ('00000000-0000-4000-8000-000000000001','foto','/foto/ular-01.jpg',0),
  ('00000000-0000-4000-8000-000000000001','foto','/foto/ular-04.jpg',1),
  ('00000000-0000-4000-8000-000000000002','foto','/foto/ular-02.jpg',0),
  ('00000000-0000-4000-8000-000000000002','foto','/foto/ular-05.jpg',1),
  ('00000000-0000-4000-8000-000000000003','foto','/foto/ular-03.jpg',0),
  ('00000000-0000-4000-8000-000000000003','foto','/foto/ular-06.jpg',1),
  ('00000000-0000-4000-8000-000000000004','foto','/foto/ular-04.jpg',0),
  ('00000000-0000-4000-8000-000000000004','foto','/foto/ular-07.jpg',1),
  ('00000000-0000-4000-8000-000000000005','foto','/foto/ular-05.jpg',0),
  ('00000000-0000-4000-8000-000000000006','foto','/foto/ular-06.jpg',0),
  ('00000000-0000-4000-8000-000000000007','foto','/foto/ular-07.jpg',0),
  ('00000000-0000-4000-8000-000000000008','foto','/foto/ular-07.jpg',0),
  ('00000000-0000-4000-8000-000000000008','foto','/foto/ular-01.jpg',1),
  ('00000000-0000-4000-8000-000000000009','foto','/foto/ular-01.jpg',0),
  ('00000000-0000-4000-8000-000000000010','foto','/foto/ular-02.jpg',0),
  ('00000000-0000-4000-8000-000000000011','foto','/foto/ular-03.jpg',0),
  ('00000000-0000-4000-8000-000000000012','foto','/foto/ular-04.jpg',0),
  ('00000000-0000-4000-8000-000000000013','foto','/foto/ular-05.jpg',0),
  ('00000000-0000-4000-8000-000000000014','foto','/foto/ular-06.jpg',0);

-- Hapus demo: delete from snakes where id::text like '00000000-0000-4000-8000-%';
