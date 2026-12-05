# Revisi 1 — kelompok C (Beranda & Katalog)

2026-12-05 · agent w-web · branch `claude/rev1-c-be7559` · belum di-push, belum ke `main`, **menunggu acc Ferdy**

## Selesai
- **M1:** `/katalog` halaman sendiri (cari, status, filter, urut termurah/termahal, muat lagi). Rentang harga min–maks bisa diisi bebas (+ 4 pintasan); kedua batas ikut dihitung; min > maks ditukar. State di URL (`?harga=min-maks`).
- Beranda: "Baru masuk" 8 ular terbaru (Sold paling belakang) + "Lihat semua (n)". Link lama `/?status=…`, `/?fokus=cari` dialihkan ke `/katalog`; `/#katalog` tetap mendarat di daftar 8 ular.
- Link Katalog: menu header, footer (baru), ikon cari HP, "Lihat yang ready" (K4), halaman 404 toko. Nav bawah HP dapat ikon Katalog lagi (5 halaman + WA).
- **U3:** harga hero K4 HP ditulis penuh; `formatRupiahRingkas` dihapus.
- Latar: Beranda dan Katalog lewat `LatarHalaman` dengan susunan masing-masing.
- Perbaikan: panel filter HP tertimpa nav bawah (sekarang portal ke `body`); chip filter aktif desktop menempel ke kartu.

## Belum (menunggu commit `REV1-DATA` dari sesi A+B)
- **U1:** keterangan "Minus" di kartu/poster ular ber-`minus_info` (`KartuUlar`, `HeroKonsep3`, `HeroKonsep4`).
- **U4/T3:** estimasi PO bertanggal dari `po_estimasi_tanggal`. Label pil status PO dibuat di `lib/status.ts` (di luar daftar milik dua sesi): cek dulu apa yang diubah A+B.

## Di luar berkas sesi C
- `app/(toko)/ular/[slug]/page.tsx` (milik A+B): tombol "Kembali ke katalog" masih ke `/#katalog`; ganti ke `/katalog`.
- Eyebrow hero masih "Captive bred · garansi hidup" di data mock lokal worktree ini (klaim dihapus oleh kelompok A).

## Cek
- tsc bersih, eslint 0 error, `node --test scripts/uji/*.test.mjs` 44/44 (baru: `katalog.test.mjs`), `next build` lolos.
- `publik-gabung.mjs` SEMUA LOLOS (375 + 1280), `interaksi.mjs` lolos (port/channel diganti sementara). `gabung.mjs` dan `revisi.mjs` sudah basi sejak popup dibuang, tidak dijalankan.
- Visual 375 dan 1280, tema K3 dan K4.
