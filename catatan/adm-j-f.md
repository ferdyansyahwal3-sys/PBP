# Admin J + F

2026-12-07 · agent w-web · branch `claude/adm-j-f-2e1d48` (dari main lokal 981011a) · belum di-push/merge. Mode mock.

## J (hal. 16) + sisa D2 — menunggu konfirmasi Ferdy
Sebagian besar hal. 16 sudah ada sejak A/D2. Yang ditambah:
- Nomor HP pembeli bisa diketuk (buka WA).
- Booking dibatalkan (bukan hanya kedaluwarsa) menampilkan "DP hangus" + tombol "WA pemberitahuan"; teks WA dibedakan.
- Pesan WA bawaan mengikuti status (dulu "Pembayaran diterima" walau bukti belum di-acc).
- Bukti ongkir tambahan muncul di tab Menunggu konfirmasi dan Dashboard (acc/tolak bisa dari Dashboard).
- Judul riwayat ongkir tambahan dibedakan (tanpa migrasi).

Cek: tsc bersih, eslint 0 error, 64/64 unit, transaksi-servis SEMUA LOLOS, next build, browser (HP dan 1280). Tombol acc/tolak tambahan tidak diklik di browser (aksinya lolos di tes layanan).

## F foto makan (S4) — selesai, menunggu acc
- Detail transaksi booking: kartu "Foto makan" (unggah + keterangan, hapus, maks 5). Hanya saat DP diterima dan belum lunas.
- Biaya makan = jumlah foto x tarif per minggu; tanpa foto Rp0. Nominal tetap beku di link tagihan; bila jumlah foto berubah, admin diberi peringatan untuk "Hitung ulang nominal".
- Pembeli: foto di Lacak dan Beranda, hanya akun pemilik (`/api/akun/foto-makan/[id]`, selain pemilik 404). Berkas di bucket privat `bukti`.
- Teks halaman booking dan FAQ (`konten-seed.json`) mengikuti aturan baru.
- Migrasi `0130_j_f_foto_makan.sql` (tabel + RLS + FAQ), belum dijalankan di Supabase asli.
- Untuk penggabungan dengan G+K: `app/(toko)/page.tsx` (+1 komponen) dan `konten-seed.json` (1 jawaban FAQ) ikut diubah.
- Cek: tsc, eslint 0 error, 63/63 unit, transaksi-servis, uji-migrasi, next build, browser 375. Tombol hapus foto tidak diklik di browser.

## Follow-up (tidak dikerjakan)
- `scripts/uji/seed-dashboard.mjs` masih memakai tarif "kelompok", gagal di mode pulau bawaan.
- PRD §5.5 butir 3 masih menulis biaya makan otomatis per minggu (digantikan v0.12).
- Pesanan dibatalkan masih menampilkan "Sisa" tagihan di kartu Biaya.

## Revisi J dari Ferdy (2026-12-07)
- Daftar transaksi: keterangan tambahan jadi pil di bagian bawah foto: "Ongkir +", "H-n" (sisa booking, hanya yang masih berjalan), "DP hangus", "Refund". Teks di bawah kartu dihapus.
- HP: tab yang dipilih di tengah, kecuali tab ujung (Semua, Booking) yang tetap di tepi (`TabGeser.tsx`); digeser tanpa memilih kembali ke tengah setelah 1,5 detik. Desktop tetap.

- Revisi Ferdy: di detail booking (desktop) Riwayat sejajar di samping Foto makan; pilih foto jadi kotak dengan tombol "Pilih foto".

## Acc Ferdy (2026-12-07)
- J + D2 + F di-acc, digabung ke main lokal. Belum di-push ke GitHub.
- Saat gabung G+K: berkas yang sama-sama disentuh `app/admin/(panel)/transaksi/aksi.ts` dan `lib/repo/transaksi.ts`.
