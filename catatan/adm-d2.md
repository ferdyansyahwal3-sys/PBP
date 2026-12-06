# Revisi 1 — Admin B2 + D2

2026-12-06 · agent w-web · branch `claude/adm-b2-d2-b1e5a8` (dari `main` lokal 0167fea) · belum di-acc, belum di-merge, belum di-push. Mode mock (Supabase asli tidak disentuh).

## B2 (form ular admin) — dicek ulang, tidak ada yang rusak
Diuji end-to-end (375 dan 1280, Chrome sistem): tanggal lahir, ASF/Rat/Mencit maks 2 (pilihan ke-3 terkunci, Mencit tanpa Sapih), 1 betina + maks 2 jantan, keterangan minus, estimasi PO (tanggal, muncul bila status PO), Analisis AI gagal → prompt + salin + kolom tempel. Semua tersimpan dan terbaca lagi di form edit. Satu-satunya error console = 503 dari endpoint AI karena API key Gemini belum diisi (wajar).
- **Latar admin:** `components/admin/LatarAdmin.tsx` (daun kanan-atas kecil, daun lepas kiri desktop, ular kanan-bawah; lapisan 60% opasitas, jadi lebih tipis dari halaman publik). Dipasang di daftar ular, form baru, form edit. Tidak ada di belakang tabel/form. Halaman admin lain (tugas sesi lain) bisa memakai komponen yang sama.

## D2
- **Ongkir per pulau (S2a, S2b):** 7 pulau (Sumatra, Jawa, Kalimantan, Sulawesi, Bali dan Nusa Tenggara, Maluku, Papua), tarif per kg diisi manual di Pengaturan → tab Ongkir (`TabOngkir.tsx`). Provinsi dipetakan ke pulau (`lib/hitung/regions.ts`, `lib/hitung/pulau.ts`). Mode provinsi dan Jawa/Luar Jawa dibuang. Form order: pilihan provinsi dikelompokkan per pulau; pulau tanpa tarif nonaktif ("tanya ongkir via WA"). `cariTarif(tarif, region)` tidak lagi menerima mode; `ongkir_mode` selalu "pulau" (kolom DB tetap ada). Pesanan lama tetap terbaca (snapshot).
- **Tambah ongkir (S3):** di detail transaksi, kartu "Ongkir tambahan" (muncul bila sudah lunas dan belum batal/retur/kedaluwarsa): nominal + keterangan (chip contoh: sehari sampai, ONS) → link `/ongkir/[token]` (salin / kirim WA / batalkan). Pembeli membuka link, memilih rekening, unggah bukti sendiri; admin acc/tolak (alasan terlihat pembeli, boleh unggah ulang). Tidak mengubah total pesanan. Di Lacak pembeli muncul daftar ongkir tambahan + tombol bayar. Disimpan di tabel baru `ongkir_tambahan` (terpisah dari `payments`, jadi logika status lunas/retur tidak berubah).
- **Rekening tanpa batas (S5):** batas 10 dihapus (pagar teknis 200). Tab Pembayaran dipindah ke `TabRekening.tsx` (tambah, hapus, urutkan, hitungan).
- **Migrasi `0110_rev1_ongkir.sql`** (aman dijalankan ulang): pulau di `regions`, tarif lama dibuang (admin isi ulang), tabel `ongkir_tambahan` + RLS admin. `scripts/gabung-migrasi.mjs` perlu dijalankan ulang bila Ferdy memakai berkas gabungan.

## Berkas yang disentuh bersama sesi I
`components/transaksi/admin/FormPengaturan.tsx` (isi tab Pembayaran/Ongkir diganti dua komponen, state-nya dibuang, prop `regions` dibuang), `app/admin/(panel)/pengaturan/page.tsx` (tanpa regions), `aksi.ts` (rekening + ongkir dipindah ke `aksi-pembayaran.ts`). Sesi I sudah diberi tahu lewat pesan.

## Cek
tsc bersih; eslint 0 error; 57/57 tes unit; `transaksi-servis` SEMUA LOLOS (+ ongkir per pulau, alur tambah ongkir); `uji-migrasi` lolos 2 putaran (+ akses ongkir_tambahan, 7 pulau); `next build` lolos. Playwright sementara (375 dan 1280): form ular B2, pengaturan ongkir/rekening (12 rekening tersimpan), form order per pulau, tambah ongkir → link → unggah bukti pembeli → acc admin. Data uji hanya di `.data` (gitignored).

## Perlu diketahui / belum
- Migrasi 0110 belum dijalankan di Supabase asli; adapter Supabase untuk `ongkir_tambahan` belum diuji di project nyata.
- Bukti ongkir tambahan yang menunggu acc belum muncul di tab "Menunggu konfirmasi" dan Dashboard (hanya di detail transaksi). Usul untuk J/I.
- Laporan/Keuangan (M): ongkir tambahan lunas (`ongkir_tambahan.status='acc'`) harus dihitung sebagai pendapatan ongkir ditagih.
- Riwayat memakai jenis event yang ada ("tagihan", "bukti_masuk", "acc", "ditolak") dengan catatan "Ongkir tambahan …"; labelnya masih "Link tagihan dibuat" di timeline.
- Teks FAQ/PRD yang menyebut Jawa/Luar Jawa atau provinsi: tidak ditemukan di kode; PRD tidak disunting.

## Usulan perubahan PRD
- §5.3: tarif per **pulau** (7 kunci), `shipping_rates.jenis='pulau'`; hapus dua mode lama; hal. 17 tab Ongkir = 7 isian, tanpa pratinjau mode.
- §4.3 hal. 16: kartu "Ongkir tambahan" (setelah lunas), halaman baru `/ongkir/[token]`.
- §6: tabel `ongkir_tambahan` (order_id, nominal, catatan, token, status, bukti_path, rekening_tujuan, alasan_tolak, dikonfirmasi_pada); `regions.pulau` 7 nilai.
- Hal. 17/§5: rekening tanpa batas.

## Waktu & token
Estimasi awal ±2–3 jam, ±250rb token. Aktual: konteks sesi ±330rb dari 400rb; kuota 5 jam 12% → lihat akhir sesi, mingguan 16%.
