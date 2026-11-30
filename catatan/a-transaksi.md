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

### Bagian 2 — Halaman pembeli (selesai, menunggu acc)
- Halaman: `/order/[slug]` (+`?tipe=po`), `/booking/[slug]`, `/pesanan`, `/pesanan/[kode]`, `/tagihan/[token]`; Cek ongkir di `/ular/[slug]`; `TombolAksi` kini menaut ke `/order`, `/booking`, `/order?tipe=po` (Diskusi tetap WA).
- API: `POST /api/bukti` (jpg/png/webp/heic, ≤5 MB, cek tanda tangan berkas, rate limit), `GET /api/lokasi` (Nominatim server-side, UA jelas, 1 req/detik, cache 10 mnt, rate limit/IP, koordinat tidak disimpan/dicatat; `GEOCODER=google` + `GOOGLE_MAPS_API_KEY` opsional; cadangan kode ISO untuk Jakarta).
- Keputusan: Langkah 2 (bayar) tampil di halaman lacak (`?baru=1`), bukan halaman terpisah; dropdown wilayah selalu per provinsi (dikelompokkan Jawa/Luar Jawa) supaya provinsi tersimpan walau mode ongkir "kelompok"; footer HP disembunyikan di Lacak/Order/Booking/Tagihan (permintaan Ferdy).
- Berkas milik chat lain yang disentuh (minimal): `components/TombolAksi.tsx`, `app/(toko)/ular/[slug]/page.tsx` (+CekOngkir), `components/SembunyiDiHPUlar.tsx`, `.claude/launch.json` (+config `pbp-transaksi`).
- Teruji di browser (375 & 1280): order → kode → upload bukti (dikompres webp) → status "Menunggu konfirmasi"; booking form + simulasi biaya makan; lacak tidak ditemukan; tagihan token salah. **Belum** diuji di browser: halaman Tagihan yang valid (butuh acc admin → diuji di bagian 3), "Pakai lokasi saya" via GPS asli (API-nya sudah dites lewat curl).

### Keputusan Ferdy 2026-11-30 (revisi)
- **DP booking HANGUS di semua kasus** (kedaluwarsa maupun dibatalkan): tidak ada refund booking, tombol Refund admin tidak muncul untuk booking. Biaya makan tetap dibayar saat pelunasan. PO gagal dari toko tetap DP utuh; retur/klaim garansi tetap refund. Dikerjakan di `lib/hitung/status.ts` (`aksiAdmin.refund`), `lib/repo/transaksi.ts` (`refundDefault`), teks aturan di form booking, tes diperbarui.
- **PERLU DIUBAH chat lain / Ferdy:** PRD §5.5 poin 5 + §4.3 halaman 16 (Refund booking) + §5.9 (potongan biaya makan booking kedaluwarsa jadi: seluruh DP diakui pendapatan saat kedaluwarsa) dan teks FAQ/Aturan booking (kelompok C/F) masih menulis "DP dikembalikan dipotong biaya makan". Kelompok E2 (keuangan): DP hangus = pendapatan pada tanggal kedaluwarsa/batal.
- HP: tombol aksi ukuran lebih kecil (py-3, 15px), bar bawah tidak menempel.

### Bagian 3 — Admin transaksi (SUDAH DIUJI di browser 2026-11-30, lihat "Hasil uji bagian 3" di bawah)
Sudah ditulis (tsc + eslint bersih, belum dibuka di browser):
- Menu: `lib/admin-menu.ts` + Transaksi, Pengaturan.
- `/admin/transaksi` (tab Pembelian/Menunggu konfirmasi/PO/Booking + badge, filter status/cari/tanggal, H-3 + WA pengingat, Acc/Tolak inline), `/admin/transaksi/[id]` (pembeli, biaya, pembayaran + bukti, riwayat, progres Dikemas→Dikirim(+resi, ongkir aktual)→Selesai, Retur, Batal, link tagihan buat/salin/WA/buat ulang, refund PO/retur, DP hangus booking, template WA, catatan), `/admin/pengaturan` (Pembayaran/Kontak/Ongkir).
- `app/api/admin/bukti` (bukti hanya untuk admin), `lib/hitung/wa.ts` (template WA), `lib/repo/transaksi.ts` (+`bukti` di baris daftar).
- Komponen: `components/transaksi/admin/{Dialog,AksiBukti,PanelAksi,FormPengaturan}.tsx`; aksi: `app/admin/(panel)/{transaksi,pengaturan}/aksi.ts`.
- `.env.local` (gitignored) berisi akun admin mock untuk uji; kata sandinya dibaca dari berkas itu, jangan ditulis di chat/commit.
Sisa pekerjaan: (1) uji di browser 375 & 1280 alur lengkap (login admin → Pengaturan isi rekening/tarif → pembeli order → admin acc → kirim resi; booking → acc DP → buat link tagihan → buka `/tagihan/[token]` di sisi pembeli (belum pernah diuji valid) → upload pelunasan → acc → Sold; tolak bukti; kedaluwarsa; retur; batal), (2) perbaiki bug, (3) `scripts/uji/` skrip Playwright opsional, (4) `next build` + eslint, (5) hapus-ular-tanpa-transaksi: kordinasi chat web utama (`snakeAdaTransaksi`), (6) security-review ringan (IDOR/aksi admin, rate limit, bukti), (7) minta acc Ferdy (gate 3), lalu rangkum "selesai kalau" PRD §9 Fase 2 & 3. Jangan push, jangan merge ke main.


### Hasil uji bagian 3 (2026-11-30, dev server mock, Chrome pane 375px & 1280px)
Alur yang lolos end-to-end lewat UI: Pengaturan (rekening, kontak, tarif Jawa/Luar Jawa) → order → acc bukti → Dikemas → Dikirim + resi + ongkir aktual → Selesai → Retur → Kembalikan ke katalog (ular Ready) → Tandai refund; booking → acc DP → buat link tagihan → `/tagihan/[token]` sisi pembeli (valid) → upload pelunasan → acc → ular Sold; buat ulang link (token lama "tidak berlaku lagi", nominal tetap beku); booking kedaluwarsa (batas diubah di `.data/mock-transaksi.json`) → status Kedaluwarsa, DP hangus, ular Ready; tolak bukti (alasan tampil di halaman lacak + batas bayar baru); PO → acc DP → batalkan → refund DP utuh. Tidak ada overflow horizontal di 375px.
Bug yang ditemukan & diperbaiki:
- `transaksi/aksi.ts`: Next 16.4 menolak `export const x = () =>` di berkas `"use server"` → semua jadi `export async function` (halaman admin transaksi 500 sebelumnya).
- `PanelAksi`: hydration mismatch (`window.location.origin` saat render) → `useSyncExternalStore`.
- Tombol retur bertuliskan "Tandai DP sudah dikembalikan" untuk order → sekarang "Tandai refund sudah dikirim" (PO tetap "DP").
- Event refund menulis angka mentah ("Refund 2780000") → "Refund Rp2.780.000 ditandai sudah dikirim" (`lib/hitung/transisi.ts`).
- Template WA default selalu "Pembayaran diterima" → mengikuti status (dikemas/resi/retur/hangus/refund/pengingat).
- Dialog batal PO tidak menyebut DP kembali utuh → ditambahkan.
- `Pengaturan` tidak muncul di bar bawah HP → `utamaHP: true` di `lib/admin-menu.ts` (kelompok Dashboard bisa menggantinya dengan "Lainnya").
Tes otomatis lolos: hitung.test (14), transaksi-servis, transaksi-db, uji-migrasi, tsc, eslint, next build.
Security review ringan: semua server action admin (`transaksi/aksi.ts`, `pengaturan/aksi.ts`) memanggil `requireAdmin` + layout panel; `/api/admin/bukti` 401 tanpa sesi, nama berkas di-regex (path traversal 401/404), signed URL 5 menit di Supabase; `/api/bukti`, `/api/lokasi`, `/tagihan/[token]` dibatasi rate limit; `.env.local` dan `.data/` tidak ter-commit.
Belum diuji (butuh Supabase asli/perangkat): row lock ular sebenarnya (`transaksi-db.mjs` memakai simulasi), RLS & storage bukti asli, GPS asli di HP, upload foto kamera HP, WA terkirim sungguhan.
Catatan untuk kelompok lain: FAQ seed C (`supabase/migrations/0030_konten_seed.sql` + `lib/repo/konten-seed.json`) masih menulis "booking lewat batas → DP dikembalikan dipotong biaya makan", padahal keputusan Ferdy: DP booking hangus di semua kasus. Perlu diganti oleh chat konten. Sisa: hapus-ular-tanpa-transaksi (`snakeAdaTransaksi`) dikoordinasikan dengan chat web utama.

**Gate 3 di-acc Ferdy (2026-11-30)**, dengan catatan: akan ada revisi nanti. FAQ booking "DP hangus" sudah diganti kelompok C di branch claude/fase-c-konten-4a2a59.
