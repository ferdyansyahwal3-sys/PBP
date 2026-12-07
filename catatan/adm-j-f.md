# Admin J + F

2026-12-07 · agent w-web · branch `claude/adm-j-f-2e1d48` (dari main lokal 981011a) · belum di-push/merge. Mode mock.

## J (hal. 16) + sisa D2 — menunggu konfirmasi Ferdy
Sebagian besar hal. 16 sudah ada sejak A/D2. Yang ditambah:
- Nomor HP pembeli bisa diketuk (buka WA).
- Booking dibatalkan (bukan hanya kedaluwarsa) menampilkan "DP hangus" + tombol "WA pemberitahuan"; teks WA dibedakan.
- Pesan WA bawaan mengikuti status (dulu "Pembayaran diterima" walau bukti belum di-acc).
- Bukti ongkir tambahan muncul di tab Menunggu konfirmasi dan Dashboard (acc/tolak bisa dari Dashboard).
- Judul riwayat ongkir tambahan dibedakan (tanpa migrasi).

Cek: tsc bersih, eslint 0 error, 64/64 unit, transaksi-servis SEMUA LOLOS, next build, browser (HP dan 1280). Tombol acc/tolak tambahan tidak diklik di browser (aksinya lolos di tes layanan).

## F — DITAHAN sampai Ferdy konfirmasi J
Draf (belum diuji) ada di branch `adm-f-wip`. Lanjutkan dengan `git cherry-pick -n adm-f-wip`. Migrasi 0130.

## Follow-up (tidak dikerjakan)
- `scripts/uji/seed-dashboard.mjs` masih memakai tarif "kelompok", gagal di mode pulau bawaan.
- Pesanan dibatalkan masih menampilkan "Sisa" tagihan di kartu Biaya.

## Revisi J dari Ferdy (2026-12-07)
- Daftar transaksi: keterangan ongkir tambahan jadi pil "Ongkir tambahan" di foto, di bawah pil status.
- HP: tab yang dipilih di tengah, kecuali tab ujung (Semua, Booking) yang tetap di tepi (`TabGeser.tsx`); digeser tanpa memilih kembali ke tengah setelah 1,5 detik. Desktop tetap.
- Follow-up: booking dibatalkan masih menulis "Sisa masa booking N hari" di kartu daftar (bug lama).
