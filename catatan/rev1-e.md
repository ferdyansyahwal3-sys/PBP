# Revisi 1 — kelompok E (Akun pembeli): T4, S6, M6

2026-12-06 · agent w-web · branch `claude/rev1-e-3407b4` (dari `main` lokal 826b16a) · **di-acc Ferdy** dan digabung ke `main` lokal atas permintaannya (2026-12-06), belum di-push

D1 (Order & Lacak, T1–T3) sudah masuk branch ini (merge `main` 1da6ee9; bentrok hanya di `FormTransaksi.tsx`, keduanya dipertahankan).

## Selesai (mode tiruan)
- **T4:** setelah bukti bayar terkirim, popup "Buat akun" muncul dan tidak bisa ditutup (Esc, klik latar, pindah halaman tidak melewati). Hanya berisi buat akun (email + password atau Google), tanpa pilihan "Sudah punya akun" (permintaan Ferdy, juga di `/daftar`). Pemilik akun lama yang sedang keluar cukup isi email + password lamanya, langsung tersambung; `/masuk` tetap ada untuk login. Ada tautan chat admin bila kesulitan (tidak menutup popup). Atas permintaan Ferdy: kotak kode pesanan dihilangkan, diberi aksen daun + ular, nama lengkap dan email terisi dari pesanan. Tombol Google di bawah tombol "Buat akun" dengan garis "atau", dan ada garis antara teks pembuka dan isian (juga di `/daftar`, `/masuk`).
- **Email jadi wajib di form Order/PO/Booking** (supaya popup bisa terisi otomatis).
- **S6:** pesanan dan alamat tersimpan ke akun; Order/PO/Booking berikutnya terisi otomatis. `/akun`: daftar pesanan, ubah data, keluar. Halaman baru `/masuk`, `/daftar`. Tombol akun di header HP dan desktop.
- **M6:** setelah akun jadi, popup di Beranda sekali: langkah per perangkat (iPhone, iPad, HP/tablet Android, laptop) dan browser, ditebak otomatis dan bisa diganti; tombol "Pasang sekarang" bila browser mendukung. Bisa dibuka lagi dari `/akun`. Ikon aplikasi (`public/ikon`, `scripts/buat-ikon.mjs`) + `app/manifest.ts`.
- Latar daun + ular di Masuk, Daftar, Akun, Google tiruan (`components/akun/LatarAkun.tsx`).

## Celah keamanan yang ditutup (penting untuk Supabase)
Sebelumnya **setiap pengguna yang login dianggap admin** (policy `admin_semua`, `getAdmin()`, `proxy.ts`). Dengan pendaftaran pembeli itu berarti kebocoran total. Selain itu migrasi 0070 membuat pengguna login bisa menulis lewat view `snakes_public` dan memanggil RPC `a_buat_transaksi`.
- `0100_rev1_akun.sql`: tabel `admin_pengguna` + `adalah_admin()`, semua policy admin dan storage dibatasi, hak tulis view dan RPC dicabut, tabel `pembeli`, `orders.akun_id`.
- `lib/auth.ts`, `proxy.ts`, `scripts/seed-admin.mjs` (opsi `--angkat`) mengikuti.
- **Kelompok berikutnya:** policy baru untuk admin pakai `(select adalah_admin())`, jangan `using (true)`. View baru di `public` otomatis dapat hak tulis untuk `authenticated` (default privileges 0070): cabut.

## Cara kerja yang perlu diketahui
- Bukti kepemilikan pesanan = cookie bertanda tangan di browser yang membuat pesanan. Tahu link lacak saja tidak cukup untuk mengambil pesanan ke akun (halaman lacak menyamarkan data pribadi).
- **Keterbatasan:** bila pembeli pindah browser/perangkat atau menghapus cookie sebelum daftar, popup tidak muncul di sana dan pesanan itu tidak masuk akun. Usul bila perlu: klaim lewat kode + nomor HP lengkap.
- Popup dipasang di layout toko, jadi halaman Order/Lacak hampir tidak disentuh. Sentuhan untuk D1: `app/(toko)/order/aksi.ts` (1 panggilan `catatPesanan`), `HalamanForm.tsx` (kirim `awal`), `FormTransaksi.tsx` (prop `awal`, pencocokan kota/kelurahan, catatan "terisi dari akun"). `PanelBayar` dan halaman lacak tidak diubah.
- Berkas lain di luar E: `Header`, `HeaderHP`, `MenuAktif` (jarak menu dirapatkan di 1024–1279 supaya satu baris), layout, `globals.css` (1 baris), `lib/hitung/types.ts` (`akun_id`), skrip uji migrasi (+ `scripts/stub-auth.sql`), `publik-gabung.mjs` (melewati popup).

## Menunggu dari Ferdy
| Butuh | Untuk |
|---|---|
| Kunci Google Cloud OAuth (Client ID + Secret, diisi di dashboard Supabase, bukan di kode) | Tombol Google asli. Sekarang memakai halaman tiruan berlabel jelas |
| Project Supabase: jalankan migrasi sampai 0100 | Akun nyata. Kode Supabase **belum diuji** di project nyata |
| Domain web | `NEXT_PUBLIC_SITE_URL`, redirect Google, Supabase Auth; pasang di layar utama butuh HTTPS |
| Akun layanan email (SMTP) | Konfirmasi email saat daftar dan lupa password (**belum ada**; sementara lewat WA) |

## Urutan saat menyambung Supabase
1. Pendaftaran masih dimatikan → jalankan migrasi sampai `0100`.
2. `node --env-file=.env.local scripts/seed-admin.mjs`, coba masuk admin.
3. Baru nyalakan pendaftaran. Isi Site URL dan Redirect URL `<domain>/akun/oauth`.
4. Aktifkan provider Google, set env `GOOGLE_LOGIN=1`.
5. "Confirm email": disarankan **nyala** (butuh SMTP). Bila dimatikan, orang bisa mendaftar memakai email milik orang lain, lalu pemilik asli yang masuk lewat Google bisa tergabung ke akun itu. Bila nyala, popup wajib baru lepas setelah pembeli klik link konfirmasi lalu masuk.

## Usulan perubahan PRD (belum disunting)
- §1/§2: "pembeli tanpa akun" → akun wajib setelah bayar (sudah di v0.12); §10 hapus "akun pembeli" dari luar scope.
- Halaman baru: `/masuk`, `/daftar`, `/akun`.
- §6: tabel `pembeli`, `admin_pengguna`; kolom `orders.akun_id`.
- Form order: email dari opsional menjadi wajib.
- §7: admin = tercatat di `admin_pengguna`; pendaftaran Supabase dinyalakan untuk pembeli; password minimal 8.
- Belum diputuskan: lupa password pembeli (menunggu email), hapus akun.

## Cek
- tsc bersih; eslint 0 error (2 warning lama); 56/56 tes unit; uji-migrasi (+ 9 cek akses pembeli vs admin), transaksi-db, transaksi-servis, gen-sql; `next build`.
- `scripts/uji/akun.mjs` 80 cek lolos di 375 dan 1280 (Chrome sistem, port 3112); `publik-gabung.mjs` SEMUA LOLOS.
- Belum dicoba: perangkat iPhone/Android fisik (teks langkah pasang belum dicocokkan di perangkat nyata), Google asli, Supabase. Audit UI dan security review menyusul di kelompok H.

## Waktu & token
Estimasi awal: 1,5–2 jam, 250–350rb token. Aktual: konteks sesi ±335rb dari 400rb; kuota 5 jam 8% → 22%, mingguan 11% → 12%.

## Coba sendiri
`npm run build && npx next start -p 3112`. Daftar rekening dan tarif ongkir harus terisi di admin dulu supaya bisa order.
