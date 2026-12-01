# Foto ular di /kalkulator-gen (permintaan Ferdy, 2026-12-01)

Branch `claude/gen-foto-d6d6cc`.

## Tata letak
- `components/gen/PanelInduk.tsx` (`BarisGen`): foto sekarang di ATAS (lebar penuh kartu, rasio 4:3, `object-cover`, `next/image fill`), keterangan di bawahnya (nama gen, tipe, penanda "Data belum pasti", kredit, tombol hapus, pilihan bentuk). Sebelumnya thumbnail 72px di samping teks.
- `HasilGen.tsx` tidak memakai foto, jadi tidak diubah.
- Dicek di 375px dan 1280px: tanpa scroll horizontal, tanpa error console.
- `lib/gen/foto.ts`: `FotoGen = { src, kredit? }` (helper `wiki()`); foto kalkulator tetap Wikimedia + kredit.

## Foto Ferdy (aset/foto-ferdy)
Ferdy menjelaskan: 8 foto itu untuk KATALOG ular, bukan kalkulator gen. Kalkulator tetap memakai foto Wikimedia yang sudah dikelompokkan. Tidak ada foto Ferdy yang dipakai di sini.
