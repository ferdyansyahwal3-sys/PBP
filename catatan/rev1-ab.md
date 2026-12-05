# Revisi 1 — sesi A+B

## Kelompok A (Garansi & SOP) — selesai, menunggu acc Ferdy (2026-12-05)
- Satu sumber isi: `lib/repo/konten-garansi.ts` (8 bagian disalin dari poster, SOP dari lampiran REVISI-1, ringkasan untuk halaman ular). Komponen: `components/konten/PeraturanGaransi.tsx`, `SopSampai.tsx`. Kelompok D tinggal memakai `SopSampai` di Lacak.
- FAQ: dua tombol lompat, daftar tanya jawab, Peraturan Garansi (`/faq#peraturan-garansi`), SOP (`#sop-sampai`). Cara merawat: SOP di paling atas + masuk daftar isi.
- "Garansi hidup" dihapus: eyebrow beranda (`lib/seed/beranda.json`), jawaban FAQ (seed, 0030, data mock lama), migrasi `0080_rev1_garansi.sql`, dan **dua kalimat persetujuan di `components/transaksi/FormTransaksi.tsx`** (berkas kelompok D).
- Latar daun + ular di FAQ, Cara merawat, Kalkulator gen (HP dan desktop).
- Cek: tsc bersih, eslint 0 error (2 warning lama di scripts), 40/40 tes, uji-migrasi, transaksi-servis, next build lolos; dicek visual 375 dan 1280 tanpa error console. Skrip Playwright tidak dijalankan.

## Kelompok B (Ular) — DITAHAN sampai A di-acc
- Lapisan data setengah jadi diparkir di branch lokal `rev1ab-b-wip` (belum lolos tsc, **bukan** REV1-DATA; sesi C jangan merge). Lanjut: `git cherry-pick -n rev1ab-b-wip`.
