# Kelompok B · Kalkulator gen (Fase 4)

Branch `claude/fase-b-gen-2c8fc3` · 2026-11-30 · status: **fitur jalan, tes lolos, menunggu acc Ferdy** (belum di-push, belum digabung ke `main`).

## Isi
- Halaman publik `/kalkulator-gen` (`app/(toko)/kalkulator-gen/page.tsx`, `components/gen/{KalkulatorGen,PanelInduk,HasilGen}.tsx`).
- Mesin hitung murni `lib/gen/hitung.ts` (per lokus, alel kompleks, super/homozigot, pos het, letal), tipe `lib/gen/tipe.ts`, contoh cepat `lib/gen/contoh.ts`.
- Data: `node scripts/impor-gen.mjs` mengubah `aset/data/ball-python-genes.json` → `lib/gen/data/genes.json` (78 gen, 29 aturan pasangan) **dan** `supabase/migrations/0022_gen_seed.sql`. Jalankan ulang bila JSON sumber berubah (jangan sunting dua berkas hasilnya dengan tangan).
- Repo `lib/repo/gen.ts`: `genRepo.ambilDataGen()` / `simpanDataGen()`. Mock = `.data/mock-gen.json` (diisi dari seed), Supabase = tabel `genes` + `pairing_rules` (klien anon). `simpanDataGen` versi Supabase sengaja belum ada: itu tugas kelompok F.
- Migrasi: `0020_gen_kolom.sql` (kolom tambahan `genes`, indeks unik pasangan), `0021_gen_rls.sql` (anon boleh BACA genes + pairing_rules; sebelumnya dicabut di 0002), `0022_gen_seed.sql` (hasil skrip impor).

## Cara hitung (ringkas)
Pilihan induk → alel → sebaran genotipe per **lokus** (gen satu kompleks alel = satu lokus, maks 2 alel per ular) → Punnett → nama genotipe (aturan pasangan menang, selain itu dari tipe pewarisan) → kali antar-lokus → gabung nama sama. Hasil dua tampilan: **Tampilan luar** (het+normal digabung jadi "66% pos het X", default) dan **Genotipe lengkap**.

## Yang sengaja TIDAK ditebak
- 24 gen tipe pewarisan "tidak diketahui"/"other" (23 dari `ringkasan_data_tidak_pasti` + Paradox): bisa dipilih tapi diberi tanda **Data belum pasti**, **tidak ikut dihitung**, dan hasil menampilkan kartu "tidak ikut dihitung". Bila hanya gen seperti itu yang dipilih, hasil ditolak dengan penjelasan.
- Bentuk super tanpa nama di data (mis. Gravel, Spark, Bamboo): anak ditulis "Super X" + catatan "nama dan efeknya belum tercatat".
- Dominan tanpa data homozigot (Web, Shatter): anak homozigot ditulis "X homozigot" + catatan belum pasti. Pinstripe (data: tidak beda visual) digabung.
- Kombinasi dua alel satu kompleks yang tidak ada di `kombinasi_allelic_diketahui`: ditulis "A/B" + catatan "tampilan akhirnya belum pasti".
- Konflik antar-sumber (Spider, Pinstripe, Super Mojave, HGW, Enchi, Super Woma, Butter, Caramel Albino) ditampilkan apa adanya di baris gen.
- Butter dihitung sebagai alel Lesser (sesuai `daftar_sama_morph`), tetap ada catatan konfliknya.
- Risiko: 15 baris `kombinasi_letal_atau_berbahaya` diurai jadi aturan pasangan (letal / berat / sedang, dengan tanda "masih laporan forum" bila sumbernya forum). Risiko Desert (tipe tak diketahui) hanya muncul sebagai catatan gen.
- Pembulatan: 2/3 ditulis 66% (kebiasaan breeder). Maks 6 gen per induk, maks 10 lokus berbeda.

## Tes
- `node --test scripts/uji/gen.test.mjs` → 26 tes: dominan, resesif (het/pos het), ko-dominan + super, alel kompleks (Lesser×Mojave, Albino×Candy, Butter alias), super letal, letal antar-alel, gen tidak pasti, penolakan, multi-lokus, dan properti "semua gen pasti × semua bentuk jumlahnya 100%".
- `node scripts/uji/gen-sql.mjs` → migrasi 0020–0022 dari nol (PGlite): 78 gen, 29 aturan, anon bisa baca & tidak bisa tulis. `node scripts/uji-migrasi.mjs` tetap lolos.
- UI dicek di browser pane 375px dan 1280px: contoh cepat, pencarian (termasuk alias "coral" → Banana), gen tidak pasti, hasil letal, tanpa error console, tanpa scroll horizontal. `eslint` bersih, `next build` lolos.

## Untuk chat web utama / Ferdy
- **Menu "Kalkulator gen" sudah ditambahkan** (permintaan Ferdy 2026-11-30): item di `MenuAktif` (header desktop) dan tab ikon DNA di `NavBawah` HP (jadi 4 tab, `--n: 4`, lebar pil di `globals.css` dinaikkan 264→340px dan 220→284px saat mengecil).
- Hal baru tampilan (**[turunan]**, mohon acc): bar peluang memakai gaya bar progres upload (§3.13); kartu risiko memakai warna kartu "bukti ditolak" (`bata` + `#FBEDE9`, §3.14), risiko non-letal `karamel` + `linen`; chip bentuk (Visual/Super/Het/Pos het) memakai gaya chip filter; daftar saran gen = kartu `putih-hangat` + radius 22.
- Pertanyaan ke Ferdy: (1) default tampilan hasil "Tampilan luar" sudah pas, atau mau "Genotipe lengkap"? (2) tiga contoh cepat (Pastel×Pastel, Het Piebald×Het Piebald, Spider×Spider) ok?
- Untuk kelompok F (admin kelola gen): pakai `genRepo.simpanDataGen` (mock sudah jalan), buat versi Supabase; mesin hitung bisa dipakai ulang untuk "Uji di kalkulator" (`hitungAnak(data, jantan, betina)`).
- **Hiasan latar** (permintaan Ferdy 2026-11-30): daun kanan-atas, daun kiri-bawah, dan ular garis di kiri tengah (desktop saja), memakai `components/Hiasan.tsx` dari main. Hasil per anak **belum** pakai foto ular: foto morph kombinasi tidak tersedia; lihat pertanyaan ke Ferdy.
- **Foto per gen (opsi C, Ferdy 2026-11-30):** thumbnail 72px di baris gen terpilih (`PanelInduk`), peta di `lib/gen/foto.ts`. Baru 9 gen yang punya foto satu-morph (Albino, Black Pastel, Lavender Albino, Pastel, Mojave, Piebald, Spider, Woma, Hypo); sisanya tanpa gambar. Foto dari Wikimedia (CC), pencipta + lisensi ditampilkan di bawah foto. Ganti ke foto PBP sendiri cukup dengan mengubah `foto.ts`. Foto "Pastel" sekarang masih hatchling di atas koran, sebaiknya diganti foto yang lebih bersih.
- **Footer disembunyikan di HP** untuk /kalkulator-gen (lewat `SembunyiDiHPUlar`), desktop tetap tampil.
