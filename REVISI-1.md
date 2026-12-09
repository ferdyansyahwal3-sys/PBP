# PBP — Revisi 1: kelompok pengerjaan

2026-12-05 · agent w-web · **status: acc 2026-12-05 · kelompok 0 selesai**

Kode paling baru ada di branch `claude/fase-publik-gabung-e8a96b` (halaman order, PO, booking, lacak, admin transaksi). `main` belum memuatnya.

## Kode poin
- **U1–U4** Halaman utama · **L1–L3** Halaman ular · **T1–T4** PO/order/booking
- **M1–M6** Umum · **S1a–S1e, S2a–S2b, S3–S7** Sistem/admin

Aturan latar (U2 = M5): tidak jadi kelompok sendiri. Tiap kelompok mendesain latar **halamannya sendiri** (daun + ular, tipis, tidak ramai) memakai satu komponen bersama `Hiasan`.

## Urutan FIX (acc Ferdy 2026-12-05: halaman publik dulu, admin belakangan)
Menggantikan urutan awal. Rincian isi tiap kelompok ada di bawah; B dan D dipecah.

| Tahap | Urut | Kelompok | Isi | Poin |
|---|---|---|---|---|
| Publik | 1 | A. Garansi & SOP | FAQ, cara merawat, kalkulator gen | M2, M3 |
| Publik | 1 | C. Beranda & Katalog | katalog + filter harga, harga penuh, minus, tanggal PO | U1, U3, U4, M1 |
| Publik | 2 | B1. Halaman ular | data baru (REV1-DATA) + halaman ular | L1–L3 |
| Publik | 3 | D1. Order & Lacak | SOP setelah bayar, DP PO 30–90%, estimasi PO | T1–T3 |
| Publik | 4 | E. Akun pembeli | popup daftar, Google, data tersimpan, pasang di HP | T4, M6, S6 |
| Admin | 5 | B2. Input ular | form admin | S1a–S1e |
| Admin | 6 | D2. Ongkir & rekening | per pulau, tambah ongkir, rekening tanpa batas | S2, S3, S5 |
| Admin | 7 | F. Foto makan booking | hitungan minggu dari foto | S4 |
| Admin | 8 | G. Email | invoice otomatis | M4, S7 |
| Rilis | 9 | H. Uji & rilis | semua | – |

U2/M5 (latar daun + ular) melekat di tiap kelompok publik. Sesi A+B: A → B1, nanti B2. Sesi C: C. Sampai Admin selesai, data baru hanya data contoh (belum bisa tayang).

## 0. Fondasi (sekali di awal)
- Gabung branch `claude/fase-publik-gabung-e8a96b` ke `main`; commit `PRD.md` yang masih menggantung.
- Tulis perubahan aturan Revisi 1 ke PRD.
- Rapikan komponen `Hiasan`: paket baku "daun + ular" yang bisa diatur posisinya per halaman, HP dan desktop.

## A. Garansi & SOP (isi dipakai kelompok lain, jadi duluan)
- M2: FAQ memuat Peraturan Garansi (poster `aset/revisi-1/poster-garansi.jpg`, 8 bagian) dan SOP.
- M3: SOP tampil di halaman Cara merawat.
- Isi garansi dan SOP disimpan di **satu sumber**, dipakai juga oleh halaman ular (L3) dan Lacak (T1).
- Klaim lama "garansi hidup" (teks beranda dan FAQ) diganti sesuai poster: poster hanya menyebut DOA (3 jam setelah diterima atau 1x24 jam setelah status delivered) serta kesehatan, genetik, jenis kelamin 3x24 jam.
- Latar: FAQ (belum ada), Cara merawat dan Kalkulator gen (rapikan, pastikan ada ular di HP dan desktop).

## B. Ular (admin input + halaman ular, satu data)
Admin form ular:
- S1a: bila penjelasan AI gagal, muncul prompt berisi nama ular (tombol salin) + kolom tempel penjelasan manual.
- S1b: "Usia" diganti **tanggal lahir** dengan kalender.
- S1c: parent: 1 betina + sampai 2 jantan.
- S1d: keterangan makan = 3 dropdown (ASF, Rat, Mencit), tiap dropdown maksimal 2 pilihan, boleh dipakai 1–3 kategori. Hanya yang dipilih yang tampil (PRD v0.13, `aset/revisi-1/ukuran-pakan.jpg`).
  - ASF & Rat: Pinkies, Pinkbul, Sapih, Jumper, Small, Medium, Dewasa, Afkir.
  - Mencit: Pinkies, Pinkbul, Jumper, Small, Medium, Dewasa, Afkir (tanpa Sapih).
- S1e: kolom teks keterangan minus.
- T3 (sisi input): estimasi PO jadi pilihan tanggal.

Halaman ular:
- L1: jenis kelamin, tanggal lahir, berat, parent betina dan jantan, keterangan makan.
- L2: penjelasan minus tepat di bawah penjelasan ular (hanya bila ada).
- L3: keterangan garansi (ringkas + link ke FAQ).
- Latar halaman ular: sekarang baru daun, tambah ular.

Data: migrasi baru (0080+) untuk tanggal lahir, parent, makan, minus, estimasi PO bertanggal.

## C. Beranda & Katalog
- M1: halaman `/katalog` sendiri dengan urut termurah/termahal dan rentang harga (min–maks).
- U1: poster/kartu ular yang minus diberi keterangan "Minus".
- U3: harga ular unggulan di hero ditulis penuh (Rp3.500.000), bukan "Rp3,5 jt".
- U4 / T3: bagian PO menampilkan estimasi dengan tanggal.
- Latar: Beranda dan Katalog.

## D. Transaksi (Order, PO, Booking, Lacak)
- T1: setelah bayar, SOP "Setelah ball python sampai" tampil di halaman Lacak pesanan.
- T2: DP PO jadi pilihan persentase kelipatan 10% seperti booking (sekarang tetap 50%).
- T3: estimasi PO (tanggal) tampil di form PO dan Lacak.
- S2a + S2b: tarif ongkir per pulau Indonesia (termasuk Sumatra dan Papua), nominal manual di admin.
- S3: setelah pembayaran berhasil, admin bisa "Tambah ongkir" (nominal + keterangan, mis. sehari sampai / ONS) → muncul link untuk pembeli bayar dan upload bukti.
- S5: jumlah rekening tidak dibatasi (sekarang maksimal 10).
- Latar: Order, Booking, Lacak, Tagihan (sekarang baru daun, tambah ular).

## E. Akun pembeli
- T4: setelah bayar, popup wajib muncul untuk membuat akun.
- S6: data pesanan, alamat, dll. tersimpan otomatis ke akun; order berikutnya terisi otomatis.
- M6: setelah akun jadi, popup di Beranda cara menaruh web di layar utama, langkah detail sesuai perangkat dan browser (iPhone/iPad Safari atau Chrome, Android, laptop, tablet). Termasuk ikon aplikasi dan manifest.
- Latar: halaman masuk, daftar, akun.

## F. Booking: hitungan makan lewat foto
- S4: biaya makan tidak lagi otomatis per minggu. Dihitung 1 minggu saat owner mengirim foto memberi makan di admin.
- Foto + keterangan tampil di Lacak pesanan dan Beranda pemilik akun.
- Ikut berubah: rumus tagihan, simulasi di halaman booking, teks aturan di FAQ.

## G. Email nota
- M4 + S7 (digabung): invoice terkirim otomatis ke email pembeli, admin bisa kirim ulang.
- Butuh dari Ferdy: domain web dan akun layanan email (mis. Resend). Email di form jadi wajib.

## H. Uji & rilis
- Cek semua halaman punya latar daun + ular (U2/M5), HP dan desktop.
- Uji alur penuh, audit UI di chat baru, security review (wajib karena ada akun pembeli), Supabase nyata (migrasi 0005 ke atas belum dijalankan), buang data demo.

## Keputusan lama yang berubah karena revisi ini
1. Katalog dulu digabung ke Beranda (30 Nov), sekarang punya halaman sendiri.
2. PRD: pembeli tanpa akun → sekarang ada akun pembeli.
3. Biaya makan booking otomatis → manual lewat foto owner.
4. "Rp3,5 jt" di hero (acc 30 Nov) → harga penuh.

## Jawaban Ferdy (2026-12-05, acc)
1. Beranda tetap menampilkan ular: 8 terbaru + "Lihat semua".
2. DP PO 30–90%, sama dengan booking.
3. Popup akun **tidak boleh dilewati**; daftar email + password **dan** tombol Google.
4. 1 foto makan = 1 minggu, maks 5, tanpa foto tidak ditagih.
5. Foto makan hanya terlihat oleh akun pembelinya masing-masing; owner mengunggah per pembeli.
6. Tarif ongkir per pulau Indonesia, nominal diisi manual di admin.
7. Parent: diserahkan ke agent → nama, morph, foto opsional.
8. Latar halaman admin: ditanya balik Ferdy; sementara tidak dipasang.
9. Benar, maksudnya penjelasan ular dengan AI.

Menyusul dari Ferdy: domain, akun layanan email, kunci login Google (Google Cloud).

## Lampiran: teks SOP (dari Ferdy)
🐍 SETELAH BALL PYTHON SAMPAI

1. Segera buka paket dan video unboxing dari awal sampai ular keluar.
2. Masukkan ular ke kandang yang sudah siap.
3. Sediakan air bersih di kandang.
4. Wajib melakukan karantina dan pisahkan dari ball python lainnya untuk mencegah risiko yang tidak diinginkan.
5. Jangan handling selama 2 hari agar ular bisa beradaptasi.
6. Jika ada kendala atau kondisi yang tidak normal, segera hubungi aku dan sertakan foto/video.

Terima kasih sudah mempercayakan Ball Python kepada Presiden Ball Python 🐍

## Keputusan tambahan (2026-12-06)
- Latar daun + ular **dipasang juga di halaman admin** (jawaban Ferdy untuk Q8, menggantikan "tidak dipasang"). Pakai `components/LatarHalaman.tsx`, dirancang per halaman admin, hanya di tepi (tidak di belakang tabel/form), lebih tipis dari halaman publik. Melekat di tiap kelompok admin.
- Kelompok admin tersisa: B2 (jadi), D2, F, G, I (Dashboard + Pengaturan lengkap), J (Detail transaksi lengkap), K (Konten & data gen), L (Pengeluaran), M (Laporan & Keuangan), lalu H dan N (uji, keamanan, SEO, rilis).
