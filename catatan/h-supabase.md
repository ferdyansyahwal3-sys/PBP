# Kelompok H — Supabase & akun admin (2026-11-30)

## Status
Project Supabase PBP (ref `fqjvgpfjrncijtwvjiee`, plan Free) sudah memuat migrasi 0001–0004, 0020, 0021, 0070 (DDL lewat SQL Editor) dan data seed 0022 (78 gen, 29 aturan) + 0030 (konten merawat, 11 FAQ) lewat `scripts/isi-data-supabase.mjs`. Belum ada ular di project (data uji sudah dihapus, termasuk berkasnya di Storage).

## Temuan penting untuk SEMUA kelompok
1. **Project Supabase baru tidak memberi hak akses otomatis pada tabel baru** di schema `public`. Tanpa GRANT, `authenticated` (admin) dan `service_role` ditolak "permission denied" walau RLS benar. `0070_h_grants.sql` memberi `authenticated` + `service_role` hak penuh pada semua tabel (sekarang dan default untuk tabel baru yang dibuat role yang sama).
2. **`anon` sengaja tidak diberi hak umum.** Migrasi kelompok lain yang membuat tabel/view yang boleh dibaca publik HARUS menulis `grant select on <tabel> to anon` + policy RLS sendiri (contoh benar: 0021 milik B). Lupa ini = pembeli melihat error, bukan kebocoran.
3. RLS terverifikasi di server nyata: anon ditolak di `snakes`, `orders`, `payments`, `expenses`, `settings`, `order_events`, `ai_cache`, `expense_categories`; boleh baca `snakes_public`, `settings_public`, `regions`, `genes`, `pairing_rules`, `content`, `faqs`. Ular yang disembunyikan tidak lewat `snakes_public` (404 di `/ular/slug`, hilang dari katalog).
4. Storage: `media` publik (baca), `bukti` dan `nota` privat (URL publik/anon langsung → 400; signed URL → 200). Berkas media ikut dihapus dari bucket saat ular dihapus atau fotonya dibuang dari form (bug ditemukan saat uji: sebelumnya yatim).

## Cara menjalankan migrasi (mudah diulang)
- Tes lokal dari nol: `node scripts/uji-migrasi.mjs` (PGlite, 2 putaran; sekarang ikut `service_role`).
- Ke Supabase nyata, 2 langkah:
  1. DDL: `node scripts/gabung-migrasi.mjs <nomor-awal>` → `.data/semua-migrasi.sql`, tempel di SQL Editor project (atau MCP `apply_migration` bila project ada di organisasi yang terhubung). Migrasi yang hanya berisi data besar (0022, 0030) tidak perlu ditempel.
  2. Data: `node --env-file=.env.local scripts/isi-data-supabase.mjs` (gen di-upsert per nama, aturan pasangan diganti utuh, konten TIDAK menimpa suntingan admin, FAQ/testimoni hanya bila kosong).
- Kenapa dua langkah: tidak ada koneksi Postgres langsung dari mesin dev (service role key tidak bisa menjalankan DDL lewat REST). Kalau Ferdy menaruh `SUPABASE_DB_URL` (Session pooler) di `.env.local`, runner satu-langkah bisa dibuat (butuh dev-dependency `pg`).
- Migrasi kelompok A (0005–0019: RPC kunci, dll.), D (0040+), E, F, G menyusul setelah digabung: jalankan langkah 1 untuk nomor barunya, uji RLS-nya (butir 2 di atas).

## Akun admin (PRD v0.10)
- Satu akun; tanpa lupa password, tanpa `/admin/reset-password` (tidak ada sisa referensinya di kode).
- `node --env-file=.env.local scripts/seed-admin.mjs` membuat user Supabase Auth dari `ADMIN_EMAIL`/`ADMIN_PASSWORD` (`.env.local`, gitignored; `.env.example` hanya kunci kosong). Aman diulang: email sudah ada → password diperbarui (= cara ganti password). Menolak bila ada akun lain di Auth.
- Pendaftaran publik dimatikan di dashboard (Allow new users to sign up = off), dicek lewat `/auth/v1/settings` → `disable_signup:true`.
- Peringatan: password uji saat ini pendek (8 karakter). Ganti ke yang panjang sebelum tayang (ubah `.env.local`, jalankan ulang seed-admin).

## Penjagaan
- `proxy.ts` (konvensi Next 16, pengganti middleware): `/admin/*` dan `/api/admin/*`. Supabase: `getUser()` memvalidasi sesi ke server Auth + menyegarkan token ke cookie; tanpa sesi → redirect `/admin/masuk` (halaman) atau 401 JSON (API). Sudah masuk lalu buka `/admin/masuk` → ke `/admin/ular`.
- Lapis kedua tetap: `requireAdmin()` di layout panel dan aksi, `getAdmin()` di route upload.
- Login salah: pesan umum "Email atau password salah" (tidak membedakan email/password).

## Uji end-to-end (browser pane, 375px, project nyata)
Login salah → pesan umum; login benar → `/admin/ular`; tambah ular + foto (PNG → webp di bucket `media`, URL publik 200); tampil di Beranda/katalog + `/ular/slug` 200; sembunyikan → hilang & 404; hapus → baris + media + berkas Storage hilang. `tsc` dan eslint bersih. Belum diuji di 1280px dan belum lewat Playwright (browser Playwright tidak terpasang).

## Belum / catatan
- Tabel `orders` dst. belum diuji dengan data (menunggu A digabung).
- `supabase/seed_demo.sql` TIDAK dimuat ke project nyata (hanya untuk uji lokal).
- Tombol Keluar belum diuji ulang di Supabase mode (memanggil `auth.signOut`).
