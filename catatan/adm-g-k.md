# Admin G (email nota) + K (konten dan data gen)

2026-12-07 · agent w-web · branch `claude/adm-g-k-7561f9` (dari main lokal 981011a) · belum di-acc, belum di-merge, belum di-push. Diuji mode mock.

## G. Email nota
- Terkirim otomatis saat admin **Acc** pembayaran (DP, penuh, pelunasan) dan acc ongkir tambahan. Isi: rincian biaya, pembayaran yang diterima, sisa, alamat, link Lacak (dari `NEXT_PUBLIC_SITE_URL`). Gagal kirim tidak membatalkan acc; dicatat.
- Email di form pemesanan sudah wajib sejak kelompok E.
- Layanan (`lib/email/kirim.ts`): `GMAIL_APP_PASSWORD` + `EMAIL_PENGIRIM` → Gmail; kalau kosong `RESEND_API_KEY` → Resend; mode mock tanpa keduanya → `.data/email-keluar/`.
- **Resend tanpa domain hanya bisa mengirim ke email pemilik akun Resend.** `EMAIL_PENGIRIM` di env utama beralamat gmail, jadi untuk pembeli asli perlu `GMAIL_APP_PASSWORD` (diisi Ferdy).
- Migrasi `0140_email_log.sql`.

### PASANG SAAT PENGGABUNGAN (halaman detail transaksi milik J)
Di `app/admin/(panel)/transaksi/[id]/page.tsx`:
```tsx
import { KirimUlangEmail } from "@/components/admin/email/KirimUlangEmail";
<KirimUlangEmail orderId={o.id} email={o.email} adaBayar={d.payments.some((p) => p.status === "acc")} />
```
Sudah diuji dipasang sementara di atas kartu Ongkir tambahan, lalu dilepas lagi.

Disentuh di wilayah bersama J/F (kecil): `transaksi/aksi.ts` (`accAksi`, `accTambahanAksi` memanggil `kirimNota` lewat `after`), `lib/repo/transaksi.ts` (`acc` dan `accTambahan` mengembalikan `orderId`).
Bila F mengubah rumus biaya makan, nota ikut otomatis (memakai `detail().biaya`).

## K. `/admin/konten` (hal. 18)
- Tab Beranda, Perawatan (urut, gambar, pratinjau), FAQ (kategori, tampil di Beranda), Testimoni (teks / screenshot WA / foto), Data gen (cari, filter, tambah/edit/hapus, aturan pengecualian, Uji di kalkulator).
- Screenshot WA tampil sebagai kartu geser di Beranda, ketuk untuk layar penuh **[turunan]**.
- Disentuh di luar folder sendiri: `lib/repo/mock.ts` (konten Beranda bisa diubah), `lib/repo/konten.ts`, `TestimoniBeranda`, `KalkulatorGen` + halamannya (`?gen=`), `lib/admin-menu.ts`.
- Migrasi `0141_konten_testimoni.sql` (**wajib dijalankan di Supabase**, tanpa ini testimoni di Beranda kosong).

## Cek
tsc bersih; eslint 0 error; `node --test scripts/uji/*.test.mjs` 68/68 (termasuk `gk.test.mjs`); `uji-migrasi` lolos; `transaksi-servis` lolos; `next build` lolos; `scripts/uji/gk.mjs` (375 dan 1280) SEMUA LOLOS.

## Belum
- Pengiriman email sungguhan (Gmail/Resend) belum diuji: belum ada App Password.
- Jalur Supabase untuk konten, gen, dan email_log belum diuji di project asli.
- `scripts/gabung-migrasi.mjs` perlu dijalankan ulang bila memakai berkas migrasi gabungan.
- `scripts/uji/seed-dashboard.mjs` (lama) gagal sejak ongkir per pulau (`jenis: "kelompok"`): belum diperbaiki.

## Putusan Ferdy (2026-12-07)
- Email: uji Gmail ditunda, **menunggu Resend** (perlu domain terverifikasi di Resend; setelah ada, isi `EMAIL_PENGIRIM` dengan alamat domain itu dan biarkan `GMAIL_APP_PASSWORD` kosong).
- Testimoni **hanya foto screenshot WA**: admin cuma mengunggah screenshot, Beranda menampilkannya (geser otomatis, ketuk layar penuh). Testimoni teks/foto lama tidak tampil lagi, datanya tidak dihapus. PRD hal. 18 perlu disesuaikan.

## Susulan setelah G+K
- Testimoni: hanya screenshot chat WA, tanpa nama/kota/teks di halaman publik.
- Sidebar laptop: sub-menu Ular, Transaksi, Konten.
- main (J+F, d1ebd9d) sudah digabung ke branch ini. Tombol "Kirim ulang nota" SUDAH terpasang di detail transaksi (bagian "PASANG SAAT PENGGABUNGAN" tidak perlu lagi).
- Tab Konten di HP pakai TabGeser seperti Transaksi: Perawatan, FAQ, Testimoni ke tengah; Beranda dan Data gen mentok di ujung.
- Belum di main, belum di-push. Migrasi 0130, 0140, 0141 belum dijalankan di Supabase.
