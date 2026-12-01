# Kelompok D: Tema Konsep 4 + Analisis AI

2026-11-30 · branch `claude/fase-d-k4-ai-b8a44b` · belum di-push, belum di-merge.

## Yang jadi
- `components/hero-k4/HeroKonsep4.tsx` (server, satu DOM untuk HP + desktop), `AksiHeroHP.tsx` (Order/Booking HP, sementara WA), `pilih.ts` (`pilihBaruMasuk`).
- Cara beli K4 = **komponen `CaraBeli` yang sudah ada** (file konsep4 identik dengan konsep3: desktop miring, HP sejajar). Tidak dibuat komponen baru.
- `formatRupiahRingkas` sudah ada di `lib/format.ts`; dipakai hanya di kartu unggulan HP.
- Analisis AI: `app/api/admin/ai/analisis/route.ts` (POST `{morph, buatUlang?}`, cek sesi admin), `lib/ai/{prompt,gemini,morph-hash,analisis}.ts`, `lib/repo/ai.ts` (cache `ai_cache`; mock `.data/mock-ai.json`; Supabase lewat sesi admin, RLS `admin_semua`), `components/admin/TombolAnalisisAI.tsx`.
- Tidak ada migrasi baru (`ai_cache` sudah di `0001`). Rentang 0040-0049 tidak terpakai. Tidak ada dependensi baru.

## Kontrak pemasangan (berkas milik chat web utama: JANGAN diedit oleh D)
Diff persis: `catatan/d-k4-ai-pasang.patch` (`git apply catatan/d-k4-ai-pasang.patch`, sudah dicek `--check`). Tiga berkas:
1. `app/(toko)/page.tsx`: pilih `HeroKonsep4` bila `settings.tema_tampilan === "konsep4"`; props `unggulan = pilihUnggulan(semua)[0]`, `baru = pilihBaruMasuk(semua, unggulan)`.
2. `components/HeaderHP.tsx`: tambah atribut `data-header-hp`. K4 HP punya header kaca di dalam blok hero; hero menyembunyikan header layout lewat `<style>body:has([data-hero-k4]) [data-header-hp]{display:none}`. Tanpa atribut ini header HP dobel (aman, tidak error).
3. `components/admin/FormUlar.tsx`: `<TombolAnalisisAI morph={v.morph || v.nama} deskripsiSaatIni={v.deskripsi} onHasil={(t) => set("deskripsi", t)} />` di bawah field Deskripsi.
Saat kelompok A mengganti tombol transaksi ke `/order/[slug]`: ubah `href` di `components/hero-k4/AksiHeroHP.tsx` (satu berkas).

## Keputusan teknis
- Model Gemini default `gemini-3.5-flash`, bisa diganti env `GEMINI_MODEL` (bukan rahasia). `gemini-2.5-flash` dijadwalkan mati 16 Okt 2026 menurut tabel deprecation Google (sumber saling berbeda; cek ulang saat key diisi). `GEMINI_BASE_URL` hanya untuk uji (server palsu).
- Kunci hanya dibaca di server, dikirim lewat header `x-goog-api-key`, tidak pernah ke browser/log/URL. `.env.example` sudah `GEMINI_API_KEY=` kosong (tidak diubah).
- Cache: kunci = sha256 dari nama morph yang dinormalisasi (huruf kecil, tanpa aksen/tanda baca, kata diurutkan). Hanya nama morph masuk prompt, jadi hasil = penjelasan morph umum. "Buat ulang" lewati cache dan menimpa.
- Galat: 429 → "Kuota AI habis, coba lagi nanti"; key kosong/ditolak (400/401/403) → "Fitur AI belum aktif…"; lainnya → "AI sedang bermasalah…". Selalu disertai "isi deskripsi manual"; tidak pernah ada teks palsu.
- Mode mock tanpa key → teks tiruan berawalan `[CONTOH DEMO, bukan hasil AI]`, tidak masuk cache. Mode Supabase tanpa key → pesan ramah (bukan demo).
- Bila deskripsi sudah berisi, hasil AI tidak menimpa diam-diam: muncul konfirmasi Ganti / Simpan yang lama.
- [turunan] pil status di foto kartu unggulan (desktop kanan-atas karena kiri-atas tertutup "Baru masuk"; HP kiri-atas), supaya ular Dibooking/PO tidak tampil seperti Ready. Tombol HP: Ready = Order+Booking, PO = Pesan PO, lainnya nonaktif (sama dengan `TombolAksi`).

## Tes
- `node scripts/uji/ai.mjs tanpa-key` (5/5) dan `dengan-key` (10/10, server Gemini palsu di :3199): 401 tanpa sesi, 415, 400 morph kosong, demo bertanda, cache hit morph sama beda urutan, Buat ulang, key di header bukan URL, 429/403/500 pesan ramah dan tidak di-cache.
- UI di browser pane: 375 dan 1280, tanpa scroll horizontal (sw=cw), header HP layout tersembunyi, form admin: Analisis AI → draft masuk, Buat ulang → konfirmasi ganti.
- Kontras (hitungan dari stop gradasi, zona teks di kiri/atas): eyebrow sand ≈6+:1, H1 krem ≥7:1, paragraf linen ≈5,3:1 (HP, titik terburuk) dan ≈5,8:1 (desktop), tombol ghost krem ≈5,5:1. Semua ≥4,5:1.
- `next build` dan `eslint .` bersih.
- Belum diuji: panggilan nyata ke Google (butuh key dan izin Ferdy), Supabase nyata (kelompok H).
