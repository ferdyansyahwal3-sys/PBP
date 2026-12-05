# Foto ular di /kalkulator-gen (permintaan Ferdy, 2026-12-01)

Branch `claude/gen-foto-d6d6cc`.

## Tata letak
- `components/gen/PanelInduk.tsx` (`BarisGen`): foto sekarang di ATAS (lebar penuh kartu, rasio 4:3, `object-cover`, `next/image fill`), keterangan di bawahnya (nama gen, tipe, penanda "Data belum pasti", kredit, tombol hapus, pilihan bentuk). Sebelumnya thumbnail 72px di samping teks.
- `HasilGen.tsx` tidak memakai foto, jadi tidak diubah.
- Dicek di 375px dan 1280px: tanpa scroll horizontal, tanpa error console.
- `lib/gen/foto.ts`: `FotoGen = { src, kredit? }` (helper `wiki()`); foto kalkulator tetap Wikimedia + kredit.

## Foto Ferdy (aset/foto-ferdy)
Ferdy menjelaskan: 8 foto itu untuk KATALOG ular, bukan kalkulator gen. Kalkulator tetap memakai foto Wikimedia yang sudah dikelompokkan. Tidak ada foto Ferdy yang dipakai di sini.

## Update: foto Ferdy ke katalog
- Kalkulator tetap foto Wikimedia. Foto Ferdy masuk katalog: demo "Piebald" (`supabase/demo-snakes.json`, lalu `node scripts/gen-demo-sql.mjs` → `seed_demo.sql`) sekarang memakai `ular-07` dan `ular-01` (`public/foto/`). Hanya Piebald karena hanya itu yang pasti secara visual.
- Foto 02-06 dan 08 menunggu nama morph dari Ferdy. Catatan dev: `.data/mock-ular.json` di-seed sekali; hapus berkasnya agar demo dimuat ulang.

## Update 2: foto Ferdy acak untuk uji tampilan (permintaan Ferdy)
Ferdy: nama morph tidak perlu dipatok, acak saja, hanya untuk menguji tampilan. Semua 14 ular demo di `supabase/demo-snakes.json` kini memakai `public/foto/ular-01..08.jpg` secara berputar (Piebald tetap 07 + 01). Hero Beranda (3 ular unggulan: Mojave Pastel, Lavender Albino, Killer Bee) otomatis ikut. **Foto tidak cocok dengan nama morph, ini DEMO**: ganti lewat editor admin sebelum tayang. `seed_demo.sql` sudah digenerate ulang.

## Update 3: galeri 'sudah terkirim' dibuang
Seluruh bagian (judul + grid) dihapus dari Beranda atas permintaan Ferdy: `<GaleriTerkirim />` dilepas dari `app/(toko)/page.tsx`, komponen `components/konten/GaleriTerkirim.tsx` dihapus. `getGaleriTerkirim` di `lib/repo/konten.ts` dan `GridGaleri` tidak disentuh. Foto galeri demo juga sudah dibuang dari `konten-demo.json`.
