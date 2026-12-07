# Admin L (Pengeluaran) + M (Laporan & Keuangan)

2026-12-07 · agent w-web · mode mock · belum di-push/merge.

## L: di branch `claude/adm-l-m-c3ed77` (dari main lokal d1ebd9d), MENUNGGU ACC FERDY
- `/admin/keuangan`: daftar pengeluaran per periode, tambah/ubah/hapus, foto nota (privat, maks 5 MB), ular terkait, filter kategori, cari, kelola kategori, ekspor CSV. Tab lain hal. 20 menyusul bersama M.
- Migrasi `0150_l_pengeluaran.sql` (6 kategori bawaan; hapus ular tidak tertahan catatan pengeluaran). Belum dijalankan di Supabase asli.
- Cek: tsc bersih, eslint 0 error, 63/63 unit, uji-migrasi, next build, browser (tambah+nota, ubah, hapus, kategori dipakai ditolak, cari, filter, CSV, nota/API tanpa sesi 401; 375 dan 1280).

## M: di branch `claude/adm-m-tunggu` (commit di atas L), DITAHAN sampai L di-acc (perintah Ferdy)
- Sudah ditulis: `/admin/laporan`, tab Ringkasan/Arus kas/Laba rugi/Titipan, mesin hitung §5.9, `scripts/uji/lm-seed.mjs` (data contoh).
- Cek sejauh ini: tsc, eslint 0 error, 70/70 unit, transaksi-servis, build; di browser baru tab Ringkasan (desktop, sebelum perapian kartu). Tab lain, Laporan, PDF/cetak BELUM dilihat.
- Mengubah omzet Dashboard: ongkir tambahan ikut dihitung; order/PO lunas lalu dibatalkan tidak lagi dihitung omzet (bug lama). Kartu omzet Dashboard mengarah ke Keuangan.
- Tafsiran yang perlu dikonfirmasi: PDF = dialog cetak browser; "per rekening" hanya uang masuk (uang keluar tidak dicatat per rekening).

## Berkas bersama yang diubah (untuk gabung dengan G+K)
- `lib/admin-menu.ts`: L menambah baris Keuangan; M menambah Laporan. PRD: urutan Keuangan, Laporan, Konten, Pengaturan.
- `.claude/launch.json`: konfigurasi `pbp-lm` (port 3215).
- M saja: `lib/repo/dashboard.ts`, `app/admin/(panel)/page.tsx`, `lib/hitung/omzet.ts` dihapus (diganti `lib/hitung/keuangan.ts`), `components/transaksi/admin/TabGeser.tsx` (prop `label`).
- `package.json`: tidak diubah.
