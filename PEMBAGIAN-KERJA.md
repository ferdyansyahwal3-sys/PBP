# Pembagian kerja PBP (setelah Fase 0–1)

2026-11-30 · dibuat di sesi "web utama". Tujuannya: Ferdy bisa buka beberapa chat baru sekaligus tanpa kodenya tabrakan.
Acuan isi: `PRD.md` (perilaku & data), `DESIGN.md` (tampilan), `_state.md` (keputusan).

## 0. Yang sudah ada (jangan dikerjakan ulang)

Fase 0 (fondasi, SQL penuh §6 + RLS + bucket + seed) dan Fase 1 (admin: login, daftar ular, form ular + upload; web: Beranda K3 yang sudah memuat Katalog penuh, halaman khusus ular, nav bawah HP) sudah jadi dan lolos tes. Skema SQL **semua tabel PRD §6 sudah ada** di `supabase/migrations/0001`, jadi kelompok lain mayoritas tidak perlu mengubah tabel lama.

**Chat ini (web utama)** tetap memegang: Beranda (termasuk katalog: cari/filter/urut/muat lagi; `/katalog` hanya redirect), Halaman ular `/ular/[slug]`, `components/Hiasan.tsx`, header/nav/footer, komponen bersama (`PilStatus`, `KartuUlar`, `TombolAksi`, `GaleriUlar`, `Hiasan`, …), form & daftar admin ular, `lib/repo/{types,mock,supabase,index}.ts`. Kelompok lain **boleh membaca, jangan mengedit** berkas-berkas ini; minta lewat Ferdy ke chat ini.

## 1. Aturan anti-bentrok (wajib untuk semua chat baru)

1. **Satu chat = satu kelompok = satu folder kepemilikan** (tabel di §2). Jangan menyentuh folder kelompok lain.
2. **Pakai git worktree / branch sendiri** per chat (`fase-<kelompok>`), karena semua chat berbagi satu folder kerja. Jangan `git stash/reset/checkout` di folder bersama. Digabung ke `main` berurutan oleh Ferdy.
3. **Migrasi SQL: rentang nomor per kelompok** (tabel §2). Nama `0xxx_<kelompok>_<isi>.sql`. Jangan mengubah `0001–0004`; perubahan tabel lama = migrasi baru di rentang kelompokmu.
4. **Repository: berkas sendiri per domain** (`lib/repo/<domain>.ts` dengan implementasi mock + Supabase, memilih lewat `adaSupabase`). Penyimpan mock: `bacaJson/tulisJson` di `lib/repo/mock-store.ts` (satu berkas JSON per domain di `.data/`). Jangan menambah metode ke interface `Repo` ular.
5. **Menu admin:** tambah **satu baris** di `lib/admin-menu.ts` untuk halaman barumu. Tidak ada edit lain di sidebar.
6. **Status ular dari transaksi:** satu-satunya titik sambung adalah `lib/repo/transaksi-aktif.ts` (sekarang mengembalikan kosong). Hanya kelompok **A** yang mengisinya.
7. **CSS:** jangan menyunting `app/globals.css`. Pakai kelas utility Tailwind dari token DESIGN.md. Kalau butuh CSS khusus, CSS Module di folder sendiri.
8. **Dependensi baru:** hindari. Kalau terpaksa, `npm i` lalu commit `package.json` + lockfile dalam commit terpisah paling awal (lockfile adalah sumber konflik merge).
9. **Catatan & `_state.md`:** tulis progres ke `catatan/<kelompok>.md` milikmu, bukan `_state.md` (itu dirangkum chat web utama).
10. **Tampilan:** hanya token & komponen DESIGN.md; larangan ANTI-SLOP (§7) berlaku; hal baru ditandai [turunan] dan ditanyakan ke Ferdy.
11. Tes: `webapp-testing` di 375px dan 1280px; skrip contoh di `scripts/uji/`. Migrasi diuji dengan `node scripts/uji-migrasi.mjs` (tambahkan berkas migrasimu, harus lolos dari nol).

## 2. Kelompok kerja

| Kel. | Isi (PRD) | Folder milik | Rentang migrasi | Bisa jalan bareng dengan | Menunggu |
|---|---|---|---|---|---|
| **A. Transaksi** (Fase 2+3) | Pengaturan minimal (rekening, WA, ongkir), cek ongkir, Order/PO, Booking, Lacak, Tagihan, RPC kunci 24 jam + anti-iseng, kode lacak, acc/tolak bukti, kirim+resi, retur, refund, link tagihan, kedaluwarsa 35 hari, H-3. Mengisi `transaksi-aktif.ts` dan mengganti tombol WA sementara di `TombolAksi` | `app/(toko)/{order,booking,pesanan,tagihan}`, `app/admin/(panel)/{transaksi,pengaturan}`, `lib/hitung/*`, `lib/repo/transaksi.ts`, `lib/repo/pengaturan.ts`, `components/transaksi/*` | 0005–0019 | B, C, D, H, E1 | – |
| **B. Kalkulator gen** (Fase 4) | Halaman `/kalkulator-gen`, mesin hitung per lokus (kompleks alel, bentuk super, lethal), impor `aset/data/ball-python-genes.json`, penanda risiko | `app/(toko)/kalkulator-gen`, `lib/gen/*`, `lib/repo/gen.ts`, `components/gen/*` | 0020–0029 | semua | – |
| **C. Konten pembeli** (Fase 4) | `/perawatan` (sekarang placeholder; tombol hero Beranda menuju sini), `/faq` (ganti halaman "Segera hadir"), tabel `content`/`faqs`/`testimonials` sisi baca, komponen testimoni geser + galeri terkirim + FAQ ringkas untuk Beranda | `app/(toko)/{perawatan,faq}`, `lib/repo/konten.ts`, `components/konten/*` | 0030–0039 | semua | – |
| **D. Tema Konsep 4 + AI** (Fase 4) | `HeroKonsep4` (+ kartu "Baru masuk", varian HP, Cara beli K4, `formatRupiahRingkas`), Analisis AI (route server Gemini, cache `ai_cache`, penanganan kuota habis) sebagai komponen `TombolAnalisisAI` | `components/hero-k4/*`, `components/admin/TombolAnalisisAI.tsx`, `app/api/admin/ai/*`, `lib/ai/*`, `lib/repo/ai.ts` | 0040–0049 | semua | – |
| **E1. Pengeluaran** (Fase 5, hal. 20 tab Pengeluaran) | `expenses` + kategori default, daftar/tambah/edit/hapus, foto nota, filter | `app/admin/(panel)/keuangan/pengeluaran`, `lib/repo/pengeluaran.ts` | 0050–0054 | semua | – |
| **E2. Laporan & Keuangan** (Fase 5, hal. 19 + 20 sisanya) | Laporan penjualan, Ringkasan, Arus kas, Laba rugi, Titipan & piutang, diagram, ekspor CSV/PDF (rumus §5.9) | `app/admin/(panel)/{laporan,keuangan}` (kecuali `pengeluaran`), `lib/keuangan/*` | 0055–0059 | – | **A** (butuh data orders/payments) + E1 |
| **F. Admin Konten & data gen** (Fase 5, hal. 18) | Editor Beranda/Perawatan/FAQ/Testimoni, kelola dataset gen, "Uji di kalkulator" | `app/admin/(panel)/konten`, `components/admin/konten/*` | 0060–0064 | – | **B** dan **C** |
| **G. Pengaturan lengkap + Dashboard** (Fase 5, hal. 12 + 17) | Dashboard (angka, perlu tindakan, H-3), tab Pengaturan lengkap (Booking & PO, Penahanan, Tampilan/tema, Akun), menu "Lainnya" HP | `app/admin/(panel)/page.tsx` (dashboard), `app/admin/(panel)/pengaturan/*` tab tambahan, `components/admin/dashboard/*` | 0065–0069 | – | **A** (membuat halaman pengaturan dasar) |
| **H. Supabase & akun** | Buat project Supabase (Ferdy), jalankan migrasi, uji `lib/repo/supabase.ts` (sudah ditulis, belum pernah dijalankan), `proxy.ts`, lupa password + `/admin/reset-password` (kekurangan Fase 1), RLS & storage di server nyata | `lib/repo/supabase.ts`, `lib/auth.ts`, `app/admin/{masuk,reset-password}`, `proxy.ts`, `supabase/*` (selain migrasi kelompok lain) | 0070–0074 | semua, tetapi menguji tiap kelompok **setelah** digabung | Ferdy membuat project Supabase |
| **I. Uji, keamanan, SEO, rilis** (Fase 6) | Uji alur HP end-to-end, `security-review`, sitemap + OG, bersihkan seed demo & foto Wikimedia, push, serah deploy | seluruh repo (hanya baca + perbaikan kecil) | – | – | **Semua** kelompok digabung |

**Chat web utama (ini)** mengurus sisanya: wiring komponen dari C/D ke Beranda, SEO per-ular, polish animasi, perbaikan tampilan Beranda/Katalog/Detail, serta semua perubahan di berkas milik chat ini.

## 3. Urutan (gelombang)

- **Gelombang 1 (paralel, aman):** A, B, C, D, E1, H. Semua punya folder, migrasi, dan berkas repo sendiri.
- **Gelombang 2 (setelah merge yang disebut):** E2 (setelah A), G (setelah A), F (setelah B + C).
- **Gelombang 3:** I (setelah semuanya).

Kalau Ferdy mau lebih sedikit chat: gabungkan **B+C+D** jadi satu chat "Fase 4" (tidak ada berkas bersama di antaranya), dan **E1+E2** jadi satu chat "Keuangan" yang jalan setelah A.

**A paling besar** (Fase 2+3, ±2–3 hari). Kalau mau dibelah: **A1** = data + aturan (migrasi, RPC, `lib/hitung`, repo, `transaksi-aktif.ts`, pengaturan minimal) dikerjakan dulu dan digabung; **A2** = halaman pembeli, **A3** = admin transaksi, keduanya jalan paralel setelah A1 merge. Tanpa A1 dulu, A2/A3 akan tabrakan di data layer, jadi jangan dibelah sejak awal.

## 4. Titik sambung yang sudah disiapkan

| Titik | Berkas | Dipakai oleh |
|---|---|---|
| Status ular dari transaksi | `lib/repo/transaksi-aktif.ts` | A mengisi; `hitungStatusUlar` sudah menerima daftar transaksi |
| Penyimpan mock per domain | `lib/repo/mock-store.ts` | semua repo baru |
| Menu admin | `lib/admin-menu.ts` | tiap kelompok yang menambah halaman admin |
| Tombol Order/Booking/PO (sekarang buka WA) | `components/TombolAksi.tsx` | A mengganti tautan WA jadi `/order/[slug]`, `/booking/[slug]` (satu berkas, dikoordinasi lewat chat web utama) |
| Hero sesuai tema | `app/(toko)/page.tsx` (ada TODO) | D menyediakan `HeroKonsep4`; chat web utama memasangnya |
| Tombol Analisis AI di form ular | `components/admin/FormUlar.tsx` | D menyediakan komponen; chat web utama memasangnya |

## 5. Yang belum ada dan siapa yang mengambil

| Hal | Pemilik |
|---|---|
| Lupa password + `/admin/reset-password` (PRD hal. 11) | H |
| Hapus ular hanya bila belum punya transaksi (mock belum mengecek) | A (saat transaksi ada) |
| Cek ongkir di Detail ular | A |
| Testimoni / galeri terkirim / FAQ ringkas di Beranda | C membuat komponen, chat web utama memasang |
| HeroKonsep4 + pilihan tema di Pengaturan | D + G |
| Drag untuk mengurutkan media (sekarang tombol geser) | chat web utama (opsional) |
