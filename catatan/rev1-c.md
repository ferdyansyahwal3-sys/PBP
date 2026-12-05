# Revisi 1 — kelompok C (Beranda & Katalog)

2026-12-05 · agent w-web · branch `claude/rev1-c-be7559` · belum di-push, belum ke `main`, **menunggu acc Ferdy**

## Selesai
- **M1:** `/katalog` halaman sendiri (cari, status, filter, urut termurah/termahal, muat lagi). Rentang harga min–maks bisa diisi bebas (+ 4 pintasan); kedua batas ikut dihitung; min > maks ditukar. State di URL (`?harga=min-maks`).
- Beranda: "Baru masuk" 8 ular terbaru (Sold paling belakang) + "Lihat semua (n)". Link lama `/?status=…`, `/?fokus=cari` dialihkan ke `/katalog`; `/#katalog` tetap mendarat di daftar 8 ular.
- Link Katalog: menu header, footer (baru), ikon cari HP, "Lihat yang ready" (K4), halaman 404 toko. Nav bawah HP dapat ikon Katalog lagi (5 halaman + WA).
- **U3:** harga hero K4 HP ditulis penuh; `formatRupiahRingkas` dihapus.
- Latar: Beranda dan Katalog lewat `LatarHalaman` dengan susunan masing-masing.
- Perbaikan: panel filter HP tertimpa nav bawah (sekarang portal ke `body`); chip filter aktif desktop menempel ke kartu.

## Lanjutan (2026-12-05): data REV1-DATA di-merge (`1e58a64`)
- Permintaan Ferdy di sesi ini: **tombol "Muat lagi" dibuang**, `/katalog` menampilkan semua ular yang tampil sekaligus termasuk Sold (parameter `n` dihapus).
- **PRD v0.14** (disunting atas permintaan Ferdy): katalog tanpa muat bertahap; admin menentukan ular yang tampil untuk semua status. Saklar Tampil/Disembunyikan di admin sudah ada, tidak perlu kode baru; dites untuk ular Sold.
- **U1:** `components/PilMinus.tsx` di kartu, kapsul hero K3, kartu unggulan + "Baru masuk" K4 (K4 belum terlihat dengan data demo: unggulannya tidak minus).
- **U4/T3:** kartu PO: pil "PO" + baris "Estimasi <tanggal>"; kapsul hero K3 juga. `lib/status.ts` tidak diubah.
- Cek: tsc, eslint 0 error, 44/44, build, `publik-gabung.mjs` SEMUA LOLOS, `interaksi.mjs` 7/7, cek browser 375 + 1280.

## Di luar berkas sesi C
- `app/(toko)/ular/[slug]/page.tsx` (milik A+B): tombol "Kembali ke katalog" masih ke `/#katalog`; ganti ke `/katalog`.

## Cek
- tsc bersih, eslint 0 error, `node --test scripts/uji/*.test.mjs` 44/44 (baru: `katalog.test.mjs`), `next build` lolos.
- `publik-gabung.mjs` SEMUA LOLOS (375 + 1280), `interaksi.mjs` lolos (port/channel diganti sementara). `gabung.mjs` dan `revisi.mjs` sudah basi sejak popup dibuang, tidak dijalankan.
- Visual 375 dan 1280, tema K3 dan K4.
- Revisi Ferdy: label Minus **tidak** ditampilkan di hero (hanya kartu ular), pindah ke kanan bawah foto, gaya kaca merah transparan.
- Atas pesan sesi A+B (gambar ular baru di-acc Ferdy): posisi ular HP di Beranda dan Katalog digeser supaya kepala tidak terpotong; dicek 360/375/1280.
- Revisi Ferdy berikutnya: posisi Minus kembali ke kiri bawah foto; bentuk dan tembus pandang disamakan dengan pil Dibooking (alpha .86), warna merah tetap. Hero tetap tanpa Minus.
- Revisi Ferdy berikutnya: latar label Minus jadi krem seperti blok "Cara beli" (#F3DFB8, alpha .86), tulisan merah bata.

## Gabung dengan A+B
- Entri PRD katalog dinomori ulang jadi **v0.15** (v0.14 dipakai entri gambar ular dari A+B).
- Tautan "Kembali ke katalog" di halaman ular diarahkan ke `/katalog`.
- Diuji pada gabungan: tsc bersih, eslint 0 error (2 warning lama), 44/44 tes unit, uji-migrasi, transaksi-servis, next build; `publik-gabung.mjs` lolos di kedua tema hero; `interaksi.mjs` 7/7 (salinan sementara memakai Chrome sistem, port 3111); alur sementara admin input ular PO + minus → Katalog → halaman ular → sembunyikan lolos di 375 dan 1280; ular hiasan utuh di 360/375/1280, K3 dan K4 (`/`, `/katalog`, halaman ular, FAQ, Cara merawat).
- Tidak dijalankan: `admin.mjs`, `konten.mjs`, `ai.mjs`; `gabung.mjs`/`revisi.mjs` usang. Migrasi 0080/0081 belum dijalankan di Supabase asli.

## Status
- **Ferdy acc kelompok C**, lalu acc merge gabungan A+B + C ke `main`. Belum di-push.
- Uji gabung kering dengan `claude/rev1-ab-c65cce` (bf48656): hanya `PRD.md` yang bentrok (dua entri "v0.14", keduanya harus dipertahankan). (Sudah digabung, lihat bagian di atas.)
