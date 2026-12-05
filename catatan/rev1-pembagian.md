# Revisi 1 — pembagian dua sesi paralel (2026-12-05)

Acuan isi: `REVISI-1.md`, `PRD.md` (Changelog v0.12 + v0.13 menang bila bentrok), `DESIGN.md`, `_state.md`.

| Sesi | Branch (nama asli diberi awalan/akhiran oleh aplikasi) | Kelompok | Berkas milik | Migrasi | Port pratinjau |
|---|---|---|---|---|---|
| A+B | `rev1-ab` | A (Garansi & SOP) lalu B (Ular) | `app/(toko)/{faq,perawatan,kalkulator-gen,ular}`, `components/{konten,gen,admin}`, `lib/repo/{konten*,types,mock,supabase,index}.ts`, `lib/{types,validasi}.ts`, `app/admin/(panel)/ular`, `supabase/*` | 0080–0089 | 3110 |
| C | `rev1-c` | C (Beranda & Katalog) | `app/(toko)/{page.tsx,katalog}`, `components/{KatalogKontrol,KartuUlar,HeroKonsep3,Header,HeaderHP,NavBawah,MenuAktif,Footer}.tsx`, `components/hero-k4`, `lib/{katalog,format}.ts` | 0090–0094 (bila perlu) | 3111 |

## Kontrak data (dibuat sesi A+B, dibaca sesi C) — field di `Snake` / `UlarPublik`
- `tanggal_lahir: string | null` (YYYY-MM-DD)
- `parent_betina: Induk | null`, `parent_jantan: Induk[]` (maks 2), `Induk = { nama: string; morph: string | null; foto_url: string | null }`
- `pakan: { asf: string[]; rat: string[]; mencit: string[] }` (maks 2 per kategori)
- `minus_info: string | null` (isi = ular punya minus)
- `po_estimasi_tanggal: string | null` (YYYY-MM-DD)

Sesi A+B mengerjakan lapisan data (migrasi, tipe, repo mock + Supabase, validasi) sebagai **commit terpisah berjudul `REV1-DATA: ...`**, sedini mungkin di tahap B.
Sesi C mulai dari bagian yang tidak butuh field baru (halaman Katalog, filter harga, harga hero penuh, latar). Label minus dan estimasi PO bertanggal dikerjakan setelah commit `REV1-DATA` ada: `git log --all --grep REV1-DATA`, lalu `git merge <hash>`. Jangan membuat ulang field itu sendiri.

## Aturan
- Satu worktree per sesi; jangan `stash/reset/checkout` di folder utama. Jangan push, jangan merge ke `main` tanpa acc Ferdy.
- Jangan menyunting `PRD.md`, `REVISI-1.md`, `_state.md`; progres ditulis di `catatan/rev1-ab.md` atau `catatan/rev1-c.md`.
- Jangan menyentuh berkas milik sesi lain. Butuh perubahan di sana → bilang ke Ferdy.
- Latar daun + ular: pakai `components/LatarHalaman.tsx`, susunan khusus per halaman, tidak ramai. `Hiasan.tsx` dan `LatarHalaman.tsx` tidak diubah.
- Worktree baru: clone `node_modules` dengan `cp -cR` dari folder utama (symlink ditolak Turbopack); salin `.env.local` tanpa menampilkan isinya.
- Pratinjau: `next dev` lewat browser pane gagal mengunduh font Google; pakai `npm run build` lalu `next start`.
