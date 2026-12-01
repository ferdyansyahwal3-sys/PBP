# Foto ular di /kalkulator-gen (permintaan Ferdy, 2026-12-01)

Branch `claude/gen-foto-d6d6cc`.

## Tata letak
- `components/gen/PanelInduk.tsx` (`BarisGen`): foto sekarang di ATAS (lebar penuh kartu, rasio 4:3, `object-cover`, `next/image fill`), keterangan di bawahnya (nama gen, tipe, penanda "Data belum pasti", kredit, tombol hapus, pilihan bentuk). Sebelumnya thumbnail 72px di samping teks.
- `HasilGen.tsx` tidak memakai foto, jadi tidak diubah.
- Dicek di 375px dan 1280px: tanpa scroll horizontal, tanpa error console.

## Foto Ferdy
- Sumber `aset/foto-ferdy/ular-01..08.jpg`; yang dipakai disalin terkompresi (800px, q72, ~115 KB) ke `public/foto/`.
- `lib/gen/foto.ts`: `FotoGen = { src, kredit? }`. Helper `wiki()` (ada kredit) dan `ferdy()` (tanpa kredit).
- Morph TIDAK ditebak. Baru ular-07 (putih dengan bercak oranye, jelas piebald) dipasang untuk **Piebald**; foto Wikimedia Piebald lama diganti. Gen lain tetap pakai foto Wikimedia + kredit.
- Foto lain (01-06, 08) belum dipasang sampai Ferdy menyebut morph-nya.
