-- Kelompok C (konten pembeli): isi awal FAQ + bab perawatan kosong. DIBUAT oleh scripts/gen-konten-sql.mjs dari lib/repo/konten-seed.json.
-- FAQ hanya mengulang aturan PRD §5.4–5.6 (nilai bawaan); perawatan SENGAJA kosong (PRD tidak memuat teksnya) sampai admin mengisi.
-- Tabel dasar (content, faqs, testimonials) + RLS baca anon sudah ada di 0001/0002.

create index if not exists faqs_urutan_idx on faqs (urutan);
create index if not exists testimonials_urutan_idx on testimonials (urutan) where tampil;

insert into content (kunci, isi) values ('merawat', '{"bab": []}') on conflict (kunci) do nothing;

insert into faqs (pertanyaan, jawaban, kategori, tampil_beranda, urutan)
select * from (values
  ('Bagaimana cara booking ular?', 'Pilih DP 30–90% (kelipatan 10) dari harga ular saja, lalu transfer dan upload bukti. Setelah DP dikonfirmasi admin, ular berstatus Dibooking dan masa booking mulai dihitung.', 'Booking', true, 1),
  ('Berapa lama masa booking dan berapa biaya makannya?', 'Masa booking maksimal 35 hari sejak DP dikonfirmasi. Selama ular menunggu, ada biaya makan Rp15.000 per minggu (hari ke-1 sampai 7 dihitung 1 minggu, hari ke-10 dihitung 2 minggu), maksimal 5 minggu atau Rp75.000. Biaya makan dibayar saat pelunasan.', 'Booking', true, 2),
  ('Bagaimana kalau booking lewat batas waktu tanpa pelunasan?', 'Booking dinyatakan kedaluwarsa dan ular kembali dijual. DP dikembalikan dipotong biaya makan yang sudah berjalan. Contoh: DP Rp1.000.000, lewat 35 hari (5 minggu) → refund Rp1.000.000 − Rp75.000 = Rp925.000. Transfer refund diurus lewat WhatsApp.', 'Booking', true, 3),
  ('Bagaimana pelunasan booking?', 'Saat kamu siap melunasi, admin mengirim link tagihan lewat WhatsApp berisi sisa harga, ongkir, dan biaya makan. Nominal biaya makan dibekukan saat link dibuat. Link berlaku sampai batas booking.', 'Booking', false, 4),
  ('Apa itu PO dan apa bedanya dengan booking?', 'PO untuk ular yang belum tersedia dan punya estimasi tersedia. Kamu membayar DP PO (bawaan 50% dari harga), dan ular dicatat PO · Dipesan setelah DP dikonfirmasi. PO tidak ada biaya makan dan tidak ada batas 5 minggu. Saat ular ready, admin mengirim link tagihan berisi sisa harga dan ongkir.', 'PO', false, 5),
  ('Bagaimana kalau PO gagal dari sisi toko?', 'Bila ular PO ternyata tidak jadi tersedia, DP dikembalikan utuh.', 'PO', false, 6),
  ('Bagaimana cara membayar?', 'Transfer manual ke rekening yang tertera saat pesan, lalu upload bukti transfer. Admin memeriksa dan mengonfirmasi pembayaranmu; status pesanan bisa kamu cek kapan saja lewat halaman Lacak pesanan.', 'Pembayaran', true, 7),
  ('Berapa lama ular dikunci setelah aku memesan?', 'Ular dikunci untukmu selama 24 jam sambil menunggu pembayaran, jadi tidak diambil pembeli lain selama kamu transfer dan upload bukti.', 'Pembayaran', false, 8),
  ('Ongkir dihitung bagaimana?', 'Ongkir dihitung dari berat ular dan tarif wilayah tujuanmu, lalu ditambahkan ke total pesanan.', 'Pengiriman', false, 9),
  ('Bagaimana kalau ada masalah dengan ular setelah sampai?', 'Hubungi kami lewat WhatsApp untuk klaim garansi hidup. Admin mencatat klaimmu dan, bila disetujui, memproses retur serta refund.', 'Garansi', false, 10),
  ('Bagaimana refund dikirim?', 'Refund ditransfer admin secara manual. Nomor rekeningmu ditanyakan lewat WhatsApp dan tidak disimpan di sistem.', 'Refund', false, 11)
) as v(pertanyaan, jawaban, kategori, tampil_beranda, urutan)
where not exists (select 1 from faqs);
