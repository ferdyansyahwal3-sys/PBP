# Kelompok C — Konten pembeli (Fase 4)

2026-11-30 · branch `claude/fase-c-konten-4a2a59` · BELUM di-push, menunggu acc Ferdy.

## Yang jadi
- `/perawatan`: daftar isi (chip geser di HP, kolom kiri menempel di desktop), bab bernomor + gambar opsional + teks sederhana, tanggal diperbarui, penutup "Masih bingung? Tanya via WA". Tanpa isi → keadaan kosong jujur ("Panduannya sedang disiapkan" + tombol WA).
- `/faq`: chip kategori + cari + accordion (animasi grid 0fr→1fr, DESIGN §5 #4), `/faq#booking` membuka kategori Booking (link dari blok Cara beli tetap hidup), penutup "Belum terjawab?".
- `lib/repo/konten.ts` (baca saja): `getPerawatan`, `getFaqs`, `getFaqBeranda` (maks 4), `getTestimoni`, `getGaleriTerkirim`. Mock = `.data/mock-konten.json`; Supabase bila `adaSupabase` (BELUM diuji ke project nyata). Kontrak data untuk kelompok F: `content.kunci='merawat'` isi `{bab:[{id,judul,isi,gambar_url?,gambar_alt?}]}`, `faqs`, `testimonials` (galeri = baris yang punya `foto_url`; testimoni = baris yang punya `isi`).
- Komponen untuk Beranda, **pasang di `app/(toko)/page.tsx` (chat web utama)**: `<TestimoniBeranda />`, `<GaleriTerkirim />`, `<FaqRingkas />` dari `components/konten/*`. Semua mengambil data sendiri (server component) dan **tidak tampil bila kosong**. Saran urutan: setelah `<CaraBeli>`: Testimoni → Galeri → FAQ → penutup WA.
- Migrasi `0030_konten_seed.sql` (dibuat `scripts/gen-konten-sql.mjs` dari `lib/repo/konten-seed.json`): indeks + seed FAQ + `content('merawat')` kosong. Lolos `node scripts/uji-migrasi.mjs` dari nol 2x.
- Uji: `scripts/uji/konten.mjs` (Chrome, 375 & 1280): semua LOLOS, tanpa error console, tanpa gulir horizontal. `next build`, eslint, tsc bersih.

## Hal baru [turunan] — minta acc Ferdy
1. Kartu testimoni (putih-hangat, border sand, radius kartu, tanpa bayangan; nama + kota + isi; foto kecil bulat opsional), geser scroll-snap, panah hanya di desktop dan hanya bila >3 kartu, tanpa autoplay.
2. Grid galeri terkirim: 2 kolom HP / 4 desktop, kotak 1:1, layar penuh gaya galeri detail (panah, Esc, nomor foto).
3. Daftar isi perawatan (chip di HP, daftar bernomor di desktop) dan akordeon FAQ.

## Yang PERLU DIISI / DIPUTUSKAN FERDY (tidak dikarang)
- **Isi perawatan KOSONG**: PRD hanya menyebut topik (kandang, suhu & kelembapan, pakan, ganti kulit, tanda sakit), tidak ada isinya. Perlu teks dari Ferdy (angka suhu/kelembapan, jadwal makan, dll.) → diisi lewat editor admin (kelompok F) atau langsung ke `content`.
- **Testimoni & foto terkirim KOSONG**: perlu testimoni asli + izin pembeli + foto asli. Bagian Beranda otomatis tersembunyi sampai ada.
- **FAQ awal (11 item)** hanya mengulang aturan PRD §5.4–5.6 (DP 30–90%, 35 hari, biaya makan Rp15.000/minggu maks Rp75.000, refund, PO 50%, kunci 24 jam). Periksa: (a) angka itu bawaan & bisa diubah di pengaturan, FAQ tidak ikut otomatis; (b) **Garansi** dan **Pengiriman** hanya 1 item masing-masing karena PRD tidak merinci (lama garansi, syarat klaim, kurir, estimasi tiba) → perlu isi Ferdy; (c) kalimat "bila disetujui" di item garansi adalah tafsiran saya.
- Kategori FAQ PRD ada 6 (Garansi, Pengiriman, Pembayaran, Booking, PO, Refund); semuanya terisi minimal 1.

## Catatan teknis
- Worktree ini butuh `npm ci` sendiri (symlink node_modules ke folder induk ditolak Turbopack). Dev server preview dapat port 3101 bila 3100 dipakai.
- Playwright tidak punya browser bawaan di mesin ini; skrip uji memakai `channel: "chrome"`.
- Penulisan konten (CRUD admin) belum ada → kelompok F; `konten.ts` sengaja hanya baca.

## Update: testimoni geser otomatis (permintaan Ferdy)
- `TestimoniGeser` kini bergeser mulus terus-menerus (~45 px/detik, pita berjalan tanpa ujung, kartu diulang saat jalan). Berhenti selamanya begitu pengunjung menyentuh/klik/scroll/fokus. Tidak jalan: reduced-motion, semua kartu muat, tab tersembunyi, di luar layar.
- Data testimoni diunggah dari halaman admin (editor = kelompok F; kontrak data = `Testimoni` di `lib/repo/konten.ts`, tabel `testimonials`, foto ke bucket).
