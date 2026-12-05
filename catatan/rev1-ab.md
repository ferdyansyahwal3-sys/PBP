# Revisi 1 — sesi A+B

## Kelompok A (Garansi & SOP) — selesai, di-acc Ferdy kecuali gambar ular (sudah diganti) (2026-12-05)
- Satu sumber isi: `lib/repo/konten-garansi.ts` (8 bagian disalin dari poster, SOP dari lampiran REVISI-1, ringkasan untuk halaman ular). Komponen: `components/konten/PeraturanGaransi.tsx`, `SopSampai.tsx`. Kelompok D tinggal memakai `SopSampai` di Lacak.
- FAQ: dua tombol lompat, daftar tanya jawab, Peraturan Garansi (`/faq#peraturan-garansi`), SOP (`#sop-sampai`). Cara merawat: SOP di paling atas + masuk daftar isi.
- "Garansi hidup" dihapus: eyebrow beranda (`lib/seed/beranda.json`), jawaban FAQ (seed, 0030, data mock lama), migrasi `0080_rev1_garansi.sql`, dan **dua kalimat persetujuan di `components/transaksi/FormTransaksi.tsx`** (berkas kelompok D).
- Latar daun + ular di FAQ, Cara merawat, Kalkulator gen (HP dan desktop).
- Cek: tsc bersih, eslint 0 error (2 warning lama di scripts), 40/40 tes, uji-migrasi, transaksi-servis, next build lolos; dicek visual 375 dan 1280 tanpa error console. Skrip Playwright tidak dijalankan.

## Hiasan ular — di-acc Ferdy
- Digambar ulang jadi ular utuh (`components/Hiasan.tsx`), dipakai di semua halaman pembeli: `LatarHalaman`, `LatarDaun` (Order, Booking, Lacak, Tagihan), halaman tidak ditemukan. Kepala tidak boleh terpotong di HP. Dicatat di PRD Changelog v0.14 (diminta Ferdy). Admin tanpa latar.

## Kelompok B (Ular) — selesai, menunggu acc Ferdy (2026-12-05)
- Data: commit `1e58a64` (REV1-DATA), migrasi `0081_rev1_ular.sql`; aturan bersama di `lib/ular-info.ts`.
- Form admin: tanggal lahir (kalender), indukan (1 betina, maks 2 jantan, foto opsional), pakan ASF/Rat/Mencit (maks 2 ukuran), keterangan minus, tanggal estimasi PO; saat Analisis AI gagal muncul prompt + tombol salin + kotak tempel.
- `/ular/[slug]`: jenis kelamin, tanggal lahir, berat, minus di bawah deskripsi, makan, indukan, ringkasan garansi + tautan FAQ, latar daun + ular.
- `usia` dan `status_makan` dihapus dari tipe/repo/validasi (kolom DB tetap ada).
- Cek: tsc, eslint (0 error), 40/40 tes, uji-migrasi, transaksi-servis, next build lolos; uji alur Playwright sementara (Chrome sistem) di 375 dan 1280 lolos. Skrip Playwright lama di `scripts/uji` tidak dijalankan.

## Yang perlu diketahui
- Migrasi `0080` dan `0081` belum dijalankan di Supabase asli.
- Mode mock + `next start`: foto yang baru diunggah baru tampil setelah server di-restart (file `public/` ditambah saat jalan). Tidak diubah.
- Kolom teks "Garansi" per ular di form admin masih ada tetapi tidak tampil di halaman pembeli.
- Berkas di luar A/B yang disentuh: `FormTransaksi`, `LatarDaun`, `not-found`, `LatarHalaman`, `Hiasan`, `PRD.md`.

## Urutan baru (halaman publik dulu)
- Pesan perubahan urutan datang setelah B selesai: B2 (form admin) sudah terlanjur dikerjakan dan satu commit dengan B1 (`333229e`). Form sudah memuat semua field baru, simpan/edit ular lama diuji. Belum diputuskan: tetap ikut sekarang, atau dipisah dan diparkir sampai tahap Admin.
- Saat digabung dengan sesi C (`claude/rev1-c-be7559`): `PRD.md` akan konflik karena kedua branch punya entri "v0.14". Pertahankan kedua isi (salah satunya jadi v0.15). Menurut sesi C, `not-found.tsx` auto-merge bersih.
