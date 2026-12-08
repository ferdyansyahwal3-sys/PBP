# Nav HP titik tiga + cek login (2026-12-08, branch claude/nav-hp-71ed2d, dari main 30d4ca6)

Status: nav selesai & dites, MENUNGGU ACC Ferdy. Belum digabung/push.

## Nav
- `components/NavBawah.tsx`: 3 ikon (Beranda, Katalog, Chat WA = USULAN) + titik tiga.
- Menu pil vertikal: Kalkulator gen, Perawatan, Lacak pesanan. Aktif = lingkaran. Gelap di konsep3, terang di konsep4.
- Tutup: Escape, klik luar, gulir, pindah halaman.
- Sekalian diperbaiki: blur kaca nav hilang di hasil build (deklarasi -webkit- manual membuat yang standar dibuang).
- Cek: tsc, eslint (NavBawah), next build lolos; diuji di 375px lewat browser pane. Tema konsep4 diuji dengan mengganti atribut data-tema.
- Tidak diuji: HP asli. `scripts/uji/gabung.mjs` masih mengharapkan susunan nav lama (sudah usang sebelum ini).

## Login tersimpan: YA (mock, teruji lewat header Set-Cookie)
- Admin mock: cookie `pbp_admin` Max-Age 604800 = 7 hari sejak login, tidak diperpanjang.
- Pembeli mock: `pbp_pembeli` Max-Age 5184000 = 60 hari sejak login, tidak diperpanjang.
- Supabase (baca kode saja, BELUM diuji): @supabase/ssr menyimpan cookie 400 hari; proxy.ts menyegarkan token
  (pembeli di semua halaman, admin di /admin). Bisa lebih pendek bila project Supabase membatasi umur sesi.
- Layar utama: belum diuji di HP asli; iPhone bisa saja minta login sekali lagi di aplikasi terpasang.
- Temuan: ikon layar utama membuka "/" (toko) dan halaman publik tidak punya tautan ke /admin.

## Menyusul (tidak dikerjakan)
- `.kaca-terang` / `.kaca-gelap` di globals.css punya pola -webkit- yang sama; kemungkinan blurnya juga hilang.
