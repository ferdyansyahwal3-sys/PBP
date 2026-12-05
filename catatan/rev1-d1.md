# Revisi 1 — D1 (Order & Lacak, T1–T3)

## Selesai, di-acc Ferdy (2026-12-06)
- T1: SOP "Setelah ball python sampai" tampil di Lacak begitu bukti bayar terkirim (menunggu konfirmasi s.d. selesai). Tidak tampil sebelum bayar, saat bukti ditolak, atau bila batal/kedaluwarsa/retur. Isi dari satu sumber (`SopSampai`).
- T2: DP PO dipilih pembeli dari opsi yang sama dengan booking (30–90%). Server menolak PO tanpa pilihan atau di luar opsi. Setelan lama `po_dp_persen` kini hanya pilihan awal (50%).
- T3: estimasi PO tampil di form PO dan di Lacak (selama belum dikirim/selesai/batal). Diambil dari data ular saat ini, jadi ikut berubah bila admin mengubah tanggalnya; hilang bila ular sudah dipindah ke "tersedia".
- FAQ "Apa itu PO": teks "DP PO bawaan 50%" diganti (seed, 0030, data mock lama, migrasi `0082_rev1_dp_po.sql`).
- Latar Order/Booking/Lacak/Tagihan sudah ada sejak A+B (`LatarDaun`).

## Cek
- tsc, eslint (0 error), tes `scripts/uji/*.test.mjs` (44/44), transaksi-servis, uji-migrasi, next build lolos.
- Uji alur Playwright sementara (Chrome sistem), 375 dan 1280: PO dan order dari form sampai upload bukti. Data uji dibersihkan.
- Skrip browser lama di `scripts/uji` tidak dijalankan.

## Yang perlu diketahui
- Migrasi 0080–0082 belum dijalankan di Supabase asli.
- PRD §3 masih menulis "DP PO (default 50%)"; aturan baru sudah ada di Changelog. PRD tidak disunting sesi ini.
- D2 (ongkir per pulau, tambah ongkir, rekening tanpa batas) belum dikerjakan (tahap Admin).
- Uji gabung kering dengan sesi E (`claude/rev1-e-3407b4`): bentrok hanya di `components/transaksi/FormTransaksi.tsx`. Yang digabung belakangan perlu menyelesaikannya dan menguji ulang.
