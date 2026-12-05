# Gabung halaman publik (branch `claude/fase-publik-gabung-e8a96b`)

2026-12-01 · agent w-web · BELUM di-push, BELUM ke main, menunggu acc Ferdy.

## Yang dilakukan
- Merge `--no-ff` berurutan ke branch ini: main (C+H+B sudah di dalamnya, fast-forward) → **C** → **D** → **A**. Nol konflik teks; migrasi tidak bentrok (0001–0005, 0020–0022, 0030, 0070; D tidak punya migrasi); `node scripts/uji-migrasi.mjs` lolos dari nol 2x.
- Beranda (`app/(toko)/page.tsx`): hero dipilih dari `settings.tema_tampilan` (`HeroKonsep3` / `HeroKonsep4` + "Baru masuk"); urutan PRD §4.2: Hero → Katalog → Cara beli → Testimoni → Galeri terkirim → FAQ ringkas (maks 4 + link /faq) → Penutup WA. Testimoni/galeri/FAQ tersembunyi sendiri bila datanya kosong (sekarang testimoni + galeri kosong, tidak dikarang). Hiasan daun hero K3 tidak dipakai di K4.
- Cara beli K4 = `CaraBeli` yang sama (D mengonfirmasi file konsep4 identik); patch D menyebut `CaraBeliK4` yang tidak ada, jadi tidak dipakai.
- `AksiHeroHP` (kartu unggulan K4 di HP): tombol → `/order/[slug]`, `/booking/[slug]`, PO → `/order/[slug]?tipe=po` (sebelumnya WA). `TombolAksi` sudah begitu dari A.
- `HeaderHP`: atribut `data-header-hp` (K4 menyembunyikan header layout). `FormUlar`: `TombolAnalisisAI` di bawah Deskripsi.
- Menu header desktop: ditambah **FAQ** (PRD §4.1: Beranda, Katalog, Kalkulator gen, Perawatan, FAQ). `components/Segera.tsx` dibuang (tidak dipakai; tidak ada halaman "Segera hadir" tersisa).
- Skrip uji yang pecah akibat penggabungan diperbaiki: `transaksi-db.mjs` dan `gen-sql.mjs` butuh role `service_role` (sejak migrasi 0070 H); `transaksi-servis.mjs` meng-exclude `lib/ai` (pakai alias `@/`).
- Skrip baru `scripts/uji/publik-gabung.mjs` (Playwright + Chrome): Beranda → ular → Order → upload bukti → lacak → admin acc; Booking → bukti → acc → link tagihan → `/tagihan/[token]`; cek /kalkulator-gen /perawatan /faq /pesanan + 404; tanpa error console/network; di 375 dan 1280.

## Konflik DP booking (dijawab Ferdy 2026-12-01)
Kode A + FAQ C sudah "DP hangus" (keputusan Ferdy 2026-11-30 tercatat di `catatan/a-transaksi.md`); hanya PRD v0.10 yang usang. **Jawaban Ferdy: DP hangus.** Tidak ada perubahan kode/teks tambahan; yang perlu disamakan di **PRD.md** (ada di main checkout, belum di-commit; tidak saya sunting):
1. §4.2 hal. 8 Booking: "DP kembali dipotong biaya makan bila lewat batas" → "DP hangus bila lewat batas".
2. §4.3 hal. 16: tombol Refund hanya untuk PO gagal dan retur/klaim garansi (tidak untuk booking).
3. §5.5 poin 5 + 7: kedaluwarsa/batal → DP hangus, tidak ada refund, tidak ada rumus `max(0, dp − biaya makan)`.
4. §5.9: seluruh DP booking kedaluwarsa/batal diakui pendapatan pada tanggal kedaluwarsa/batal (bukan hanya potongan biaya makan); contoh Rp925.000 dihapus. Kelompok E2 (Keuangan) wajib ikut aturan ini.
5. §12 tambah keputusan 2026-11-30: DP booking hangus; PO gagal tetap DP utuh.

## Temuan
- Turbopack menolak `node_modules` berupa symlink; mode `--webpack` tidak memproses Tailwind (proyek hanya memasang `@tailwindcss/turbopack`, tanpa plugin PostCSS). Solusi tanpa makan disk: `cp -cR` (clone APFS) `node_modules` dari main checkout.
- Playwright menyuntik `caret-color:transparent` saat screenshot, memicu peringatan hydration palsu di input cari; skrip uji mengabaikannya.
- Pembatas laju anti-iseng (dalam memori) memblokir uji berulang dari IP sama: skrip memakai `x-forwarded-for` acak.
- Analisis AI: tombol terpasang; tanpa API key valid memberi pesan "Fitur AI belum aktif" (sesuai desain D). Belum diuji ke Google nyata.
- Cache `.data/mock-*.json` di worktree ini = data uji, gitignored.

## Hasil cek
`tsc --noEmit` bersih · `eslint .` 0 error (2 warning lama di `scripts/isi-data-supabase.mjs`, milik H) · `next build` lolos · `node --test` gen+hitung 40/40 · uji-migrasi, transaksi-db, gen-sql, transaksi-servis lolos · `publik-gabung.mjs` SEMUA LOLOS di 375 dan 1280 · tema K4 dicek di 375/1280 tanpa scroll horizontal dan tanpa error.

## Belum
- Isi Perawatan, testimoni, foto terkirim kosong (butuh isi dari Ferdy / editor admin kelompok F).
- Belum diuji ke Supabase nyata setelah A digabung (migrasi 0005 belum dijalankan di project; tugas H berikutnya).
- Jalankan ulang skrip uji butuh dev server + `.data` baru (hapus `.data/mock-transaksi.json`, restart server).

## Tambahan (2026-12-01, permintaan Ferdy)
- Nav bawah HP: ditambah ikon **Perawatan** (daun) → Beranda, Kalkulator gen, Perawatan, Lacak, WA.
- **Testimoni + galeri terkirim DEMO** (palsu): `lib/repo/konten-demo.json` (5 testimoni, 8 foto galeri, foto ular Wikimedia dari `public/mock/foto`), dipakai `lib/repo/konten.ts` HANYA di mode mock. **TODO sebelum tayang: hapus `konten-demo.json` dan baris `demo` di `konten.ts`, isi testimoni asli (+izin pembeli) lewat editor admin kelompok F.** Supabase nyata tidak menerima data demo ini.
- Cache mock `.data/mock-konten.json` mengalahkan seed; hapus bila seed/demo berubah.

## Tambahan 2 (2026-12-01, permintaan Ferdy)
- **Aksen latar** (`Hiasan`) di `/perawatan` (baru) dan `/kalkulator-gen` (ditambah daun lepas + ular), gaya sama dengan Beranda.
- **Alamat dipecah** di Order/PO/Booking: Provinsi → Kota/kabupaten → Kecamatan → Kelurahan/desa (daftar pilihan bertingkat), lalu Jalan/nomor/patokan, RT, RW, Kode pos. Kota "Lainnya, ketik sendiri" (dan data gagal dimuat) → kecamatan/kelurahan jadi isian teks. "Pakai lokasi saya" mengisi jalan/kota/kode pos; kecamatan dan kelurahan tetap dipilih pembeli.
  - Server (`app/(toko)/order/aksi.ts`) memvalidasi bagian-bagiannya lalu menyusun satu kolom `alamat` ("Jalan, RT 01/RW 02, Kel. X, Kec. Y"). **Tanpa migrasi**; admin, template WA, dan alamat lama tetap terbaca. Konsekuensi: RT/RW/kecamatan/kelurahan tidak tersimpan sebagai kolom terpisah (belum dibutuhkan laporan mana pun di PRD).
  - Data: `public/wilayah/` (4,3 MB: `index.json` provinsi→kab/kota, `kab/<kode>.json` kecamatan→kelurahan; 38 provinsi, 514 kab/kota, 7.285 kecamatan, 83.762 kelurahan/desa). Sumber: github.com/cahyadsn/wilayah `db/wilayah.sql` (MIT; Kepmendagri No 300.2.2-2138 Tahun 2025), dipecah oleh `node scripts/impor-wilayah.mjs <wilayah.sql>`. Dimuat di browser per kota saat dipilih. Menggantikan `lib/hitung/kota.ts` (dibuang): sekarang provinsi pemekaran Papua juga punya daftar kota.
  - Pemetaan provinsi aplikasi → dataset lewat nama (alias: DKI Jakarta, DI Yogyakarta) di `lib/wilayah-klien.ts`.

## Tambahan 3 (2026-12-01, revisi Ferdy)
- Alamat: urutan jadi **Kelurahan/desa dulu**, kecamatan terisi otomatis dari kelurahan (daftar kelurahan = semua kelurahan di kota itu; nama kembar diberi "(Kec. X)").
- Aksen latar Perawatan/Kalkulator gen: arah cabang disamakan halaman ular (kiri normal, kanan dibalik di desktop), tata letak HP dan desktop dibedakan, Perawatan diberi aksen tersebar sepanjang halaman (bukan hanya atas).
- Testimoni screenshot WA + alamat dipecah + DP hangus dicatat di PRD (v0.11, file PRD di main checkout, belum di-commit).
