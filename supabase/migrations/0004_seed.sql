-- PBP · seed dasar (aman untuk produksi): provinsi, settings default, konten beranda.
insert into regions (kode, provinsi, pulau) values
  ('11','Aceh','luar_jawa'),
  ('12','Sumatera Utara','luar_jawa'),
  ('13','Sumatera Barat','luar_jawa'),
  ('14','Riau','luar_jawa'),
  ('15','Jambi','luar_jawa'),
  ('16','Sumatera Selatan','luar_jawa'),
  ('17','Bengkulu','luar_jawa'),
  ('18','Lampung','luar_jawa'),
  ('19','Kepulauan Bangka Belitung','luar_jawa'),
  ('21','Kepulauan Riau','luar_jawa'),
  ('31','DKI Jakarta','jawa'),
  ('32','Jawa Barat','jawa'),
  ('33','Jawa Tengah','jawa'),
  ('34','DI Yogyakarta','jawa'),
  ('35','Jawa Timur','jawa'),
  ('36','Banten','jawa'),
  ('51','Bali','luar_jawa'),
  ('52','Nusa Tenggara Barat','luar_jawa'),
  ('53','Nusa Tenggara Timur','luar_jawa'),
  ('61','Kalimantan Barat','luar_jawa'),
  ('62','Kalimantan Tengah','luar_jawa'),
  ('63','Kalimantan Selatan','luar_jawa'),
  ('64','Kalimantan Timur','luar_jawa'),
  ('65','Kalimantan Utara','luar_jawa'),
  ('71','Sulawesi Utara','luar_jawa'),
  ('72','Sulawesi Tengah','luar_jawa'),
  ('73','Sulawesi Selatan','luar_jawa'),
  ('74','Sulawesi Tenggara','luar_jawa'),
  ('75','Gorontalo','luar_jawa'),
  ('76','Sulawesi Barat','luar_jawa'),
  ('81','Maluku','luar_jawa'),
  ('82','Maluku Utara','luar_jawa'),
  ('91','Papua','luar_jawa'),
  ('92','Papua Barat','luar_jawa'),
  ('93','Papua Selatan','luar_jawa'),
  ('94','Papua Tengah','luar_jawa'),
  ('95','Papua Pegunungan','luar_jawa'),
  ('96','Papua Barat Daya','luar_jawa')
on conflict (kode) do nothing;

insert into settings (id) values (1) on conflict (id) do nothing;

insert into content (kunci, isi) values ('beranda', '{"eyebrow": "Captive bred · garansi hidup", "judul_awal": "Morph langka nggak nunggu lama. Incaranmu", "judul_miring": "masih ada?", "judul_akhir": "", "deskripsi": "Order langsung, booking dengan DP, atau PO anakan berikutnya. Status setiap ular selalu terbaru.", "cara_judul_awal": "Tiga langkah, ", "cara_judul_miring": "tanpa ribet", "cara_judul_akhir": ".", "cara_deskripsi": "Dari pilih ular sampai ular tiba di rumah, semuanya bisa dipantau dari web.", "langkah": [{"judul": "Pilih ular", "isi": "Order langsung, booking dengan DP mulai 30%, atau PO ular yang belum tersedia."}, {"judul": "Transfer dan upload bukti", "isi": "Ular dikunci untukmu 24 jam sambil menunggu pembayaran."}, {"judul": "Lacak sampai tiba", "isi": "Cek status dan resi pakai kode pesanan, tanpa perlu akun."}]}')
on conflict (kunci) do nothing;
