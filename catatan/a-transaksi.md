# Catatan kelompok A (Transaksi) — Fase 2 + 3

Worktree/branch: `claude/fase-a-transaksi-d21f92`. Migrasi: 0005–0019. Jangan push, jangan merge sendiri.

## Kuota & estimasi (2026-11-30, awal sesi)
- Kuota 5 jam: 39% terpakai (reset 19:00 UTC, ±4 jam lagi). **Mingguan: 74% terpakai** (reset 4 Des) → ketat.
- Konteks sesi saat mulai ±190rb token (baca PRD/DESIGN besar).
- Estimasi (tebakan): data layer ±1,5 jam / ±120rb token; halaman pembeli ±2 jam / ±200rb; admin ±2 jam / ±200rb. Total kemungkinan menyentuh batas mingguan; gate per bagian supaya bisa berhenti aman.

## Keputusan teknis
- Hitung (ongkir, DP, biaya makan, refund, status order) = `lib/hitung/*`, TS murni tanpa impor nilai antar-berkas supaya tes jalan di Node tanpa dependensi (`node scripts/uji/hitung.test.mjs`).
- Mesin transisi (acc/tolak/kirim/retur/…) = `lib/hitung/transisi.ts`, dipakai mock dan Supabase (satu sumber kebenaran). Hanya pembuatan transaksi yang lewat RPC `a_buat_transaksi` (row lock).
- Status order TURUNAN dari data (`statusOrder`); kolom `orders.status` hanya salinan.

## Progres
### Bagian 1 — Data layer (selesai, menunggu acc)
- `lib/hitung/*`: ongkir, biaya (DP, biaya makan, refund, H-3, tagihan), status (turunan + aksi admin), transisi, label, kode (kode lacak/token/HP), wilayah (geocoder→regions), regions (salinan seed mock).
- Migrasi `0005_a_transaksi.sql`: kolom `orders.ip_hash`, `orders.kembali_ke_katalog`, `payments.dibuat_pada`; RPC `a_buat_transaksi` (advisory lock hp/IP + row lock ular + sapu kedaluwarsa + anti-iseng) dan `a_sapu_kedaluwarsa`; hanya `service_role`.
- Repo: `lib/repo/{transaksi,transaksi-mock,transaksi-supabase,transaksi-penyimpan,transaksi-types,penyimpan,pengaturan,supabase-servis,index-mode,transaksi-aktif}.ts`. `transaksi-aktif.ts` terisi (+ `snakeAdaTransaksi`).
- Tes: `node --test scripts/uji/hitung.test.mjs` (13), `node scripts/uji/transaksi-db.mjs` (RPC; dua pembeli & 20 paralel → 1 berhasil), `node scripts/uji/transaksi-servis.mjs` (alur penuh mock), `node scripts/uji-migrasi.mjs`.
- Catatan: PGlite satu koneksi → uji "bersamaan" di DB mengeksekusi berurutan; row lock sebenarnya perlu dicoba di Supabase nyata (kelompok H).

### Koordinasi yang dibutuhkan dari chat web utama (berkas milik mereka)
1. `mock.ts` `hapusUlar` + `supabase.ts` `hapusUlar`: tolak bila `await snakeAdaTransaksi(id)` (dari `lib/repo/transaksi-aktif.ts`). Supabase sudah terlindungi FK `orders.snake_id`.
2. `TombolAksi.tsx`: ganti tautan WA jadi `/order/[slug]`, `/booking/[slug]`, `/order/[slug]?tipe=po` (dikerjakan A pada bagian 2 bila diizinkan, kalau tidak, lewat Ferdy).
