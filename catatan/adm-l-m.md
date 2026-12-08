# Admin L (Pengeluaran) + M (Laporan & Keuangan)

2026-12-07 · agent w-web · mode mock · branch `claude/adm-l-m-c3ed77` · belum di-push/merge ke main, MENUNGGU ACC FERDY.

Berisi L + M, sudah digabung dengan main 30d4ca6 (termasuk G+K). M dimasukkan atas perintah Ferdy.

## Isi
- `/admin/keuangan`: tab Ringkasan, Arus kas, Laba rugi, Pengeluaran (tambah/ubah/hapus, foto nota privat maks 5 MB, kategori), Titipan & piutang.
- `/admin/laporan`: laporan penjualan.
- Filter periode: dropdown + tombol Tanggal (kalender sama dengan Transaksi).
- Ekspor CSV; PDF lewat dialog cetak browser.
- Migrasi `0150_l_pengeluaran.sql`, belum dijalankan di Supabase asli.

## Cek setelah digabung
- tsc bersih, eslint 0 error (3 warning lama), 74/74 unit, transaksi-servis lolos, uji-migrasi, next build.
- Browser: tab Ringkasan, Arus kas, Laba rugi, Titipan, Laporan; dropdown dan kalender; 375px tidak melebar. Hasil cetak/PDF belum dilihat.

## Perlu dikonfirmasi
- Omzet Dashboard berubah: ongkir tambahan ikut dihitung; order/PO lunas lalu dibatalkan tidak lagi jadi omzet (bug lama).
- Booking lunas lalu dibatalkan: hanya DP yang dihitung hangus.
- "Per rekening" hanya uang masuk (uang keluar tidak dicatat per rekening).

## Berkas bersama yang diubah
`lib/admin-menu.ts`, `.claude/launch.json` (pbp-lm, port 3215), `lib/repo/dashboard.ts`, `app/admin/(panel)/page.tsx`, `components/transaksi/admin/KalenderFilter.tsx` (prop `jalur`), `lib/hitung/omzet.ts` dihapus (diganti `keuangan.ts`). `package.json` tidak diubah.

## Revisi Ferdy (2026-12-07, ronde 2)
- CSV (dan Cetak/PDF) pindah ke samping tombol Tanggal.
- HP: Keuangan dapat ikon sendiri di menu bawah (`utamaHP` di `lib/admin-menu.ts`). Tafsiran dari "navigasi HP seperti Transaksi", perlu dikonfirmasi.
- Tiap tab Keuangan diberi kartu ikon + sparkline dan diagram interaktif (`components/admin/keuangan/Interaktif.tsx`).
- Cek: tsc, eslint 0 error, 74/74 unit, build, browser desktop dan 375px. Hasil cetak/PDF masih belum dilihat.

## Revisi 3 (2026-12-08)
Gaya Keuangan/Laporan disamakan dengan Dashboard (warna diagram, ukuran kartu/font, jarak), sorot diagram tanpa latar putih, tab atas disembunyikan di laptop, sidebar menjaga periode (berkas bersama: components/admin/NavAdmin.tsx). Berikutnya: bedah per halaman mulai Ringkasan. Belum digabung ke main.

## Revisi 4 dan merge (2026-12-08)
- Keuangan dan Laporan dirapikan per halaman; daftar panjang dibatasi dan digulir; sub-halaman Keuangan selalu mulai "Bulan ini" (sidebar tidak lagi menjaga periode).
- Titipan: filter periode menyaring menurut tanggal transaksi dibuat.
- Admin: pita latar dari bayangan kartu hilang (`dashboard.css`).
- Ular: angka di filter status dihapus; di Semua, ready terbaru di atas dan sold di bawah.
- Ferdy acc gabung ke main (lokal, belum push). Migrasi 0150 belum dijalankan di Supabase asli.
- Belum dicek: hasil cetak/PDF, mode gelap.
