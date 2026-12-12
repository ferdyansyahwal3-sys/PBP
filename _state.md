# Presiden Ball Phyton (PBP) — _state

**Tahap:** Build Fase 0+1 selesai & lolos tes (2026-11-30, Sonnet 5.5) → **menunggu acc Ferdy Fase 1**; belum di-push
**Mulai:** 2026-11-30 · **Agent:** w-web (sesi tim sendiri)

## Keputusan (2026-11-30)
- PRD v0.9 = acuan perilaku & data (`PRD.md`). Acuan tampilan = `aset/desain/konsep3|4-desktop|hp.html` (menang atas teks PRD, §8).
- Mulai dari NOL, kode baru. Folder lama di Trash (Jual Beli Ular) TIDAK dipakai; UI/kode lama dibuang.
- Repo GitHub BARU: https://github.com/ferdyansyahwal3-sys/PBP.git (link dari Ferdy 2026-11-30). Kode dari nol; JANGAN ambil/sentuh kode repo lama presidenballpiton. Push hanya setelah commit rapi + acc fase.
- Supabase: belum ada project PBP. Fase 0 pakai skema SQL siap (`supabase/migrations`) + lapisan repository (mock) dulu; sambung Supabase saat Ferdy bikin project. Auth admin = Supabase Auth (ikut PRD).
- Model: DESAIN = Opus. BUILD = Sonnet 5.5.
- Scope sesi build pertama: Fase 0 + Fase 1 saja, lalu gate acc.
- Logo: `aset/logo-pbp.png` (hitam di putih; buat versi transparan di public/brand). Foto ular asli: Ferdy download & kirim → taruh di `public/` hanya sementara untuk seed/demo; produksi lewat upload admin (Supabase Storage). Placeholder/mock lain dibuang setelah foto asli masuk.
- Data gen: `aset/data/ball-python-genes.json`.
- File lama di folder induk (PRD v0.7, "PBP — Desain Web Katalog.html") = arsip, abaikan.

## Desain (2026-11-30)
- `DESIGN.md` v1.0 ditulis dari ukuran asli 4 file konsep (token, tipografi, komponen, layout, animasi, anti-slop, tabel bentrok PRD vs file). Preview: `aset/desain/preview-token.html`.
- Rekomendasi `ui-ux-pro-max` (palet gelap+emas, Liquid Glass, Cormorant+Montserrat, grid fitur) DIBUANG karena bentrok referensi Ferdy; hanya daftar periksa (fokus, kontras, reduced-motion, 375px) dipakai.
- Bagian **[turunan]** (tidak ada di file, disusun dari token, perlu acc): Cara beli HP K3, panel filter HP, galeri detail, bar tombol menempel, form order/booking, halaman lacak, panel admin, footer HP, breakpoint 1024.
- Bentrok PRD vs file (DESIGN.md §8): logo .webp vs .png (di repo hanya .png); "Rp3,5 jt" (HP K4) vs format Rp penuh §8.4 (dipilih: format penuh, ditanyakan ke Ferdy); label "Unggulan minggu ini"; kelipatan 8 vs nilai file; 3 ukuran huruf di kartu; emoji "👍" dashboard dibuang.
- Kontras: placeholder input 3,7:1 (<4,5) ikut file; teks hero K4 harus di zona gelap kiri/atas.

- **ACC (2026-11-30):** DESIGN.md v1.0 di-acc. Harga kartu unggulan HP K4 = "Rp3,5 jt" (ikut file, hanya di situ; tempat lain Rp penuh). Bagian [turunan] disusun dari token, di-acc.

## Waktu & token
| Tahap | Estimasi | Aktual |
|---|---|---|
| Build Fase 0+1 | tidak diestimasi di awal | ±1,5 jam kerja · ±150rb token sesi (konteks 178rb→330rb) · kuota 5 jam 29%→42%, mingguan 62%→63% |
| Desain (DESIGN.md) | ~30-40 mnt · ~150rb token (tebakan) · kuota awal 5 jam 19% / mingguan 60% terpakai | konteks sesi ±200rb token saat gate; kuota akhir belum dicek |

## Foto demo (2026-11-30)
- Ferdy: foto ular ambil dari proyek lama (hanya foto, bukan kode). Sudah disalin ke `public/mock/foto/` (22 foto Wikimedia + `CREDITS.json`, lisensi CC BY-SA/CC0/CC BY). HANYA demo/seed; ganti dengan foto asli lewat upload admin, dan hapus folder ini + data palsu sebelum tayang. Kalau dipakai tayang wajib kredit.

## Data gen (2026-11-30)
- Ferdy kirim ulang `ball-python-genes (1).json` = identik dengan `aset/data/ball-python-genes.json` (78 gen). Dipakai Fase 4 (Kalkulator gen). 23 gen tipe pewarisan tidak diketahui (lihat `ringkasan_data_tidak_pasti`): kalkulator wajib menandai "data belum pasti", jangan dikarang.

## Build Fase 0+1 (2026-11-30)
- Stack: Next.js 16.4 (App Router, turbopack) + Tailwind v4 + TS, zod, lucide-react. Repo git lokal `main`, remote `origin` = repo PBP (belum push). 3 commit.
- Data: `lib/repo/` interface `Repo` + **mock** (JSON di `.data/mock.json`, upload ke `public/uploads`) + **supabase** (ditulis, BELUM diuji, belum ada project). Mode Supabase otomatis bila `NEXT_PUBLIC_SUPABASE_URL` + `_ANON_KEY` terisi.
- Auth admin: mock = cookie HMAC dari `.env.local` (MOCK_ADMIN_EMAIL/PASSWORD/SESSION_SECRET, gitignored); Supabase = Supabase Auth. Proteksi lewat `requireAdmin()` di layout panel + setiap aksi/route (bukan `proxy.ts`).
- SQL: `supabase/migrations/0001..0004` (skema penuh §6, RLS, bucket media/bukti/nota, seed provinsi+settings+konten beranda). Diuji dari nol 2x dengan PGlite (`node scripts/uji-migrasi.mjs`): RLS anon tidak bisa baca orders/snakes, ular tersembunyi tidak lewat view `snakes_public`. `supabase/seed_demo.sql` = DEMO (14 ular palsu), dibuat dari `supabase/demo-snakes.json` (`scripts/gen-demo-sql.mjs`).
- Tes (Playwright, `scripts/uji/`): admin end-to-end (login salah/benar, tambah ular + foto, tampil di katalog+detail, sembunyikan → hilang & 404, hapus) lolos di 375 dan 1280 tanpa error console/network; filter HP/URL/back, layar penuh, fokus, reduced-motion, data-tema lolos. `next build` + eslint bersih.
- Belum/ditunda: tombol transaksi detail (Fase 2–3), FAQ & Lacak = halaman "Segera hadir", HeroKonsep4 (tema konsep4 sementara hanya ganti latar), testimoni/galeri/FAQ beranda (tidak diisi, tidak dikarang), drag-urut media (pakai tombol geser), Analisis AI (Fase 4), sidebar admin hanya "Ular".
- **TODO sebelum tayang:** buang `public/mock/foto/`, `supabase/seed_demo.sql`, `supabase/demo-snakes.json`, data mock; ganti ke foto asli via upload admin. Eyebrow "Captive bred · garansi hidup" ada di seed (dari file desain), pastikan klaimnya benar.

## Revisi Ferdy setelah lihat Fase 1 (2026-11-30)
- Nav bawah HP diganti gaya KelolaKelas (pil melayang, hanya ikon, batang cahaya emas + sorot yang meluncur antar tab, mengecil saat gulir ke bawah). Menggantikan "tab aktif = kapsul krem" di DESIGN §3.3 (permintaan Ferdy menang). Disembunyikan juga di Detail ular (bar tombol menempel menggantikannya).
- Cara beli HP: 3 kartu rata kiri-kanan (tidak turun miring); miring hanya di desktop. Menggantikan [turunan] DESIGN §3.10 K3 HP.
- Klik kartu ular (katalog, ular lain, kapsul hero) = **popup card** yang bisa digulir: galeri, info, spesifikasi, deskripsi, 3 tombol Order / Booking / Diskusi WA (+ "Lihat halaman lengkap"). PO: "Pesan PO" + WA. Ular tidak Ready/PO: Order & Booking nonaktif. Order/Booking/PO **sementara membuka WA dengan pesan otomatis** sampai Fase 2–3. Halaman detail juga memakai 3 tombol (bar tempel HP satu baris).
- Filter katalog diubah: tombol Filter (badge) membuka panel berisi chip (jenis kelamin, harga, **semua morph**, urutan) yang bisa digulir + Reset/Terapkan; filter aktif tampil sebagai chip yang bisa dihapus; dropdown lama dibuang. (Bentuk persisnya tafsiran saya dari "ubah tampilannya"; tanya Ferdy kalau kurang pas.)
- Ferdy: sesi ini fokus ke web utama saja; sisanya dibagi ke chat baru → `PEMBAGIAN-KERJA.md` (kelompok A–I, aturan anti-bentrok, rentang migrasi, titik sambung).
- Titik sambung baru: `lib/repo/mock-store.ts`, `lib/repo/transaksi-aktif.ts`, `lib/admin-menu.ts`.

## Revisi ronde 2 (2026-11-30)
- Popup ular: tombol "Lihat halaman lengkap" dibuang; semua info sudah di popup. Halaman `/ular/[slug]` tetap ada untuk link bagikan/SEO.
- Nav bawah HP: ukuran default diperkecil (264x52, mengecil ke 220x44 saat gulir); 3 ikon (Beranda, Lacak pesanan, WA) karena Katalog digabung.
- **Katalog digabung ke Beranda** (keputusan Ferdy): cari/filter/urut/muat lagi di section `#katalog` Beranda, state di URL (`/?status=…`). `/katalog` = redirect ke `/#katalog` (link lama hidup). Menu header "Katalog" = anchor `/#katalog`.
- Tombol hero "Lihat yang ready" → "Cara merawat ular" (link `/perawatan`, sementara placeholder sampai kelompok C).
- Catatan teknis: setelah `next build` atau edit CSS besar, hapus `.next` dan restart dev (CSS dev bisa basi).

## Revisi ronde 3 (2026-11-30)
- **Popup ular dibuang.** Klik kartu/kapsul = pindah ke halaman khusus `/ular/[slug]` ala referensi Ferdy (gambar `images/1.jpg` di sesi): tombol kembali + bagikan bulat, galeri dengan **kolom thumbnail vertikal di kiri**, nama, status, harga, 4 kotak spesifikasi (jenis kelamin, usia, berat, asal), badge, "Tentang ular ini", 3 tombol (bar tempel di HP). Isinya hanya tentang ular itu: "Ular lain" dan breadcrumb dibuang.
- **Hiasan latar halus** (permintaan Ferdy, menggantikan larangan "hanya hiasan dari file" di DESIGN §7 untuk kasus ini): garis tipis daun dan ular, opasitas ±13%, di tepi saja, `components/Hiasan.tsx`. Dipakai: hero Beranda (daun kanan), katalog (daun kiri desktop, ular kanan-bawah), halaman ular (daun kanan-atas). Tidak boleh ditambah lebih ramai.
- Catatan: cache browser Playwright hilang dari mesin ini; ronde ini diverifikasi lewat browser pane bawaan (375 dan 1280). Skrip `scripts/uji/*.mjs` perlu `npx playwright install chromium` (unduh ±150 MB) untuk dijalankan lagi; skrip revisi sudah disesuaikan tapi belum dijalankan ulang.

## Push Fase 1
2026-11-30: Ferdy acc Fase 1; main di-push ke origin (ferdyansyahwal3-sys/PBP), commit terakhir 9753e10.

## Gabung publik (2026-12-01)
- Branch `claude/fase-publik-gabung-e8a96b`: main + C + D + A digabung, Beranda memasang konten (testimoni, galeri, FAQ ringkas, penutup) dan hero per tema. DP booking = HANGUS (jawaban Ferdy). Rincian + daftar perubahan PRD: `catatan/publik-gabung.md`. Digabung ke main 2026-12-05 (Revisi 1, kelompok 0); belum di-push.
- Testimoni/galeri Beranda sementara DEMO palsu (`lib/repo/konten-demo.json`, mode mock saja): hapus sebelum tayang. Nav bawah HP + Perawatan.

## Status 2026-12-07 — MULAI DARI SINI
- `main` lokal berisi Revisi 1 publik + admin B2, D2, I (981011a); belum di-push. Status lengkap: `PRD.md` §14 (v0.16).
- Ditahan menunggu perintah Ferdy: J, K, L, M, F, G, H, N.
- Menunggu Ferdy: jalankan migrasi di Supabase asli (buat ulang berkas gabungan, 0110 dan 0120 belum termasuk di yang lama; jangan ulang 0110 setelah tarif diisi), cek URL Supabase di env tanpa `/rest/v1/`, domain.
- Disk Mac hampir penuh. `node_modules` worktree lama dihapus; `npm install` dulu bila dipakai lagi.

## Revisi 1 (2026-12-05, sesi w-web baru) — riwayat
- **Rencana:** `REVISI-1.md` (kelompok 0 + A–H), di-acc Ferdy dengan 9 jawaban (ada di dokumen). Keputusan perilaku ditulis di PRD v0.12.
- **Kelompok 0 SELESAI:** branch `claude/fase-publik-gabung-e8a96b` digabung ke `main` (belum di-push); komponen `components/LatarHalaman.tsx` (susunan baku daun + ular, bisa diganti per halaman). Tampilan halaman belum berubah.
- Cek: tsc bersih, eslint 0 error, hitung 14/14, uji-migrasi, transaksi-servis, next build lolos; 9 halaman 200 di versi build. `publik-gabung.mjs` (Playwright) tidak dijalankan ulang.
- `next dev` lewat browser pane gagal mengunduh font Google (500); pratinjau pakai `npm run build` lalu config `pbp-start` (port 3201).
- Supabase nyata: migrasi 0005 belum dijalankan.
- **Berikutnya:** kelompok A (Garansi & SOP). Poster `aset/revisi-1/poster-garansi.jpg`, teks SOP di lampiran `REVISI-1.md`.
- Data pakan sudah masuk (PRD v0.13: 3 dropdown ASF/Rat/Mencit, maks 2 per kategori), dikerjakan di kelompok B. Belum di-commit.
- Menyusul dari Ferdy: domain, akun email, kunci login Google. Pertanyaan latar halaman admin: sementara tidak dipasang.

| Tahap | Estimasi | Aktual |
|---|---|---|
| Kelompokkan Revisi 1 | tidak diestimasi di awal | baca proyek + dokumen; kuota awal 5 jam 7% / mingguan 5% terpakai |
| Kelompok 0 | ±60rb token | selesai; lihat catatan cek di atas |

## 2026-12-07 — dua sesi paralel dibuka (perintah Ferdy)
- J+F: sesi "PBP J+F", branch adm-j-f, migrasi 0130–0139, catatan `catatan/adm-j-f.md`.
- G+K: sesi "PBP G+K", branch adm-g-k, migrasi 0140–0149, catatan `catatan/adm-g-k.md`. Tombol kirim ulang email dipasang di detail transaksi saat penggabungan.
- Estimasi (tebakan) per sesi 1–2 jam · ±300rb token.

## 2026-12-07 — sesi L+M dibuka (perintah Ferdy)
- J+F + sisa D2 sudah di main (d1ebd9d). G+K di branch claude/adm-g-k-7561f9, belum digabung.
- L+M: sesi "PBP L+M", branch adm-l-m, migrasi 0150–0159, catatan `catatan/adm-l-m.md`. Estimasi (tebakan) 1,5–2,5 jam · ±350rb token.

## 2026-12-07 — acc Ferdy: G+K
- Penggabungan G+K ke main di-acc (30d4ca6).
- Email nota MENYUSUL: menunggu akun/kunci Resend dari Ferdy. Belum aktif dan belum diuji kirim sungguhan.

## 2026-12-08 — sesi nav HP dibuka (perintah Ferdy)
- Sesi "PBP: nav HP publik titik tiga & cek login", branch nav-hp, catatan `catatan/nav-hp.md`. Referensi `aset/revisi-2/nav-titik-tiga.jpg`.
- Isi: 3 ikon + titik tiga (menu pil vertikal), cek apakah login tersimpan di perangkat. Estimasi (tebakan) 30–45 mnt · ±120rb token.

## 2026-12-08 — sesi backend sampai tayang (w-web)
- Project Supabase yang dipakai: `qvwidpawspmarnltrcgl` (ref di `catatan/h-supabase.md` sudah usang).
- Ferdy: login di browser bawaan, SQL ditempel dan dijalankan oleh Claude.
- `.env.local`: `/rest/v1/` sudah dihapus dari NEXT_PUBLIC_SUPABASE_URL. `.data/semua-migrasi.sql` dibuat ulang (20 berkas, 0001–0150).
- 2026-12-08 SQL 0001–0150 dijalankan di SQL Editor (sebelumnya 0 tabel/akun/bucket): sukses. Dicek lewat API: 78 gen, 29 aturan, 11 FAQ, 38 wilayah, bucket bukti & nota privat, anon ditolak di snakes/orders/admin_pengguna.
- https://pbp-mocha.vercel.app sekarang 200 (halaman utama, FAQ, admin/masuk).
- Site URL Auth sudah berisi https://pbp-pyton1.vercel.app (terkunci SSO Vercel): belum diubah, menunggu Ferdy pilih alamat resmi.
- Menunggu Ferdy: ADMIN_PASSWORD >= 12 karakter di .env.local, lalu seed-admin; pilihan alamat resmi.
- 2026-12-08 akun admin dibuat (seed-admin). Ferdy: pakai data fake dulu untuk dijelaskan ke klien, dihapus nanti; cek semua fitur ke backend.
- Data demo masuk Supabase: 14 ular (`seed_demo.sql`), 3 testimoni "(contoh)". Hapus: ular `id like '00000000-0000-4000-8000-%'`, testimoni `nama like '%(contoh)'`.
- Halaman publik di mocha 200; ular tersembunyi 404; API upload tanpa login 401. Order tertahan "ongkir belum diatur" (tarif diisi admin). Uji admin menunggu Ferdy login sendiri di browser bawaan.

## 2026-12-09 — uji di Supabase asli (pbp-mocha, admin login oleh Ferdy)
- Lolos: pengaturan rekening & ongkir, tambah ular + foto, order → bukti → acc → dikemas → dikirim, booking → DP → acc → foto makan → link tagihan → pelunasan → acc, status ular (Dibooking/Sold), keuangan + tambah pengeluaran, halaman admin & publik 200.
- Bug diperbaiki (migrasi dijalankan di Supabase, sudah dicek): 0160 pengunjung tidak bisa melihat foto ular; 0161 link tagihan server error (enum jenis_event tanpa 'tagihan').
- Belum diuji: daftar/masuk pembeli (butuh password diketik Ferdy), PO, ongkir tambahan, tolak bukti, retur/refund, editor konten, ganti tema, analisis AI, email (belum diatur: log "gagal" sesuai harapan).
- Temuan kecil belum diperbaiki: bila halaman basi setelah redeploy, tombol "Buat pesanan" berputar terus (server action 409).
- Data uji dibiarkan untuk presentasi klien (hapus nanti atas perintah Ferdy): ular demo & "Uji Backend (contoh)", testimoni "(contoh)", pesanan PBP-H6J6Y8AU & PBP-S3YQGQK5, 1 pengeluaran uji, rekening "BANK CONTOH", ongkir contoh (Sumatra 40rb, Jawa 20rb, Kalimantan 50rb, Sulawesi 50rb, Bali-NT 35rb, Maluku 70rb, Papua 90rb; WAJIB diganti tarif asli sebelum tayang).
- Masih menunggu Ferdy: alamat resmi (Site URL Auth masih pbp-pyton1), push.

## 2026-12-09 — uji putaran kedua di Supabase asli (selesai)
- Lolos: PO → bukti → tolak → upload ulang → acc; batal PO → DP dikembalikan; ongkir tambahan sampai lunas; retur/garansi → refund; konten beranda, FAQ, perawatan, testimoni screenshot, data gen (ubah → tampil di toko → dikembalikan); ganti tema 1↔2; Analisis AI (Gemini aktif); lacak pesanan (kode benar dan salah). Tidak ada bug baru yang perlu diperbaiki.
- Catatan UX: Simpan/order dari tab yang sudah basi setelah redeploy ditolak 409 (server action tidak dikenal) dan perubahan tidak tersimpan; muat ulang halaman menyelesaikannya. Belum ditangani di kode.
- Sempat tertinggal "(UJI)" di deskripsi beranda karena 409 itu; sudah dikembalikan ke teks asli.
- Sisa uji yang ikut data uji: 2 file screenshot uji di bucket media (sudah dilepas dari testimoni), 1 cache AI morph Pastel. Testimoni seed "(contoh)" berjenis teks, tidak tampil di toko (testimoni sekarang screenshot saja).
- Belum diuji: daftar/masuk akun pembeli (password diisi Ferdy), email (menunggu Resend).

## 2026-12-09 — halaman admin Akun (permintaan Ferdy: "mantau akun yang daftar")
- Branch `claude/practical-edison-026386`. `/admin/akun` + `/admin/akun/[id]`, menu "Akun" di `lib/admin-menu.ts`. Logika murni `lib/hitung/akun-admin.ts` (cari, urut, ringkasan, nomor WA), data `lib/repo/akun-admin.ts` (Supabase: `auth.admin.listUsers` + `pembeli` + `orders.akun_id` lewat service role, admin dikecualikan; mock: `.data/mock-akun.json`). Detail PRD di Changelog v0.17. TANPA migrasi SQL baru.
- Dicek mode mock: tsc bersih, eslint 0 error, `node --test` 79/79 (5 baru), `next build` lolos, akses tanpa login = redirect ke /admin/masuk (daftar dan detail), id ngawur = 404, tampilan 1280 dan 375 tanpa overflow, cari/urut/detail/link pesanan/link WA jalan.
- BELUM diuji di Supabase asli (akses ke project asli dari sesi ini ditolak pengaman): `listUsers` + `last_sign_in_at`. Uji setelah merge: buka /admin/akun di pbp-mocha.
- Revisi Ferdy: detail akun + alamat (dari profil) + "Riwayat pembelian" (ringkasan pesanan, lunas, total belanja; baris pesanan ditumpuk supaya angka tidak keluar layar di HP). node --test 80/80.
- Daftar akun: tampil 5 baris, sisanya digulir di dalam kartu (tinggi baris tetap 136px HP / 76px desktop) + petunjuk "gulir ke bawah".
- Menunggu acc Ferdy: merge ke main + push.

## 2026-12-09 — beres-beres akhir
- Site URL Supabase Auth diganti ke https://pbp-mocha.vercel.app; redirect URL pbp-mocha/** ditambah (yang pbp-pyton1 dibiarkan).
- Migrasi 0162: kebijakan baca publik di bucket media dicabut (anon tidak bisa lagi mendaftar nama file; foto tetap tampil lewat URL publik; upload admin tetap jalan). Sudah diterapkan dan diuji.
- Security Advisor sisa: 2 "Security Definer View" (snakes_public, settings_public) sengaja, adalah gerbang baca publik; adalah_admin() dipakai RLS; Leaked Password Protection hanya di paket Pro.
- Paket Supabase Free: TIDAK ada backup otomatis. Perlu keputusan Ferdy (Pro, atau ekspor berkala).

## 2026-12-09 — tampilan ke-3 (branch claude/brave-bell-22c1c4)
- Permintaan Ferdy: tambah 1 tampilan, cakupan beda sama seperti tampilan 1 vs 2. Id `konsep5`, di admin "Konsep 3". Rincian: PRD §8.1.
- Hero Konsep 3 desktop: blok cokelat tua tidak lagi selebar layar, dibuat inset bersudut bulat 44px seperti Konsep 2 ; menu atas di luar blok seperti Konsep 2 (di HP header tetap di dalam blok, selebar layar).
- Cek lokal (mode mock): migrasi dari nol lolos, tsc bersih, eslint 0 error (4 warning lama), build lolos; ganti tema lewat admin 3→2→1, beranda 375 dan 1280 tanpa geser samping dan tanpa error console. Belum diuji di HP asli dan di Supabase asli.
- Belum: jalankan `supabase/migrations/0171_tema_konsep5.sql` di Supabase asli, merge ke main, push (semua menunggu acc Ferdy). Tanpa 0170, menyimpan "Konsep 3" gagal.
- Menunggu Ferdy: apakah font (Instrument Serif + Plus Jakarta Sans), warna, kartu katalog, filter, nav bawah, dan 3 kartu keunggulan di acuan juga mau dipakai.
- `aset/tampilan-baru/` masih belum di-commit di folder utama.

## 2026-12-09 — migrasi 0170 dan 0171 di Supabase asli
- Diterapkan lewat SQL Editor (Ferdy acc via sesi induk). Hasil: 8 pulau (sumatra 10, jawa 6, kalimantan 5, sulawesi 6, maluku 2, papua 6, bali 1, nusa_tenggara 2 provinsi); tarif Bali dan Nusa Tenggara disalin dari tarif lama (35.000/kg) dan baris bali_nusa_tenggara dibuang; constraint tema menerima konsep5.
- Uji web asli: cek ongkir halaman ular menampilkan 8 pulau (Bali Rp35.000, Nusa Tenggara Rp35.000, Jawa Rp20.000); tema Konsep 3 (konsep5) tersimpan dan beranda berubah, lalu dikembalikan ke semula (konsep4 = "Konsep 2"); /admin/akun termuat tanpa error di keempat urutan (0 akun pembeli, jadi baris "terakhir masuk" belum bisa dilihat berisi).

## 2026-12-09 — data ular demo dilengkapi
- `supabase/seed_demo_lengkap.sql` (jalankan setelah seed_demo.sql): 14 ular demo + "Uji Backend (contoh)" kini punya induk betina dan jantan (nama bertanda "(contoh)", morph, foto), het, tanggal lahir, deskripsi, catatan internal, dan modal; 2 ular punya keterangan minus (Spider, Mojave).
- Diterapkan ke Supabase asli lewat API (nilai dihitung dari file SQL di PGlite, lalu PATCH 15 baris), dicek di halaman publik (induk, het, minus tampil).
- `berat_diukur_pada` sengaja dikosongkan: tidak ada di form admin dan halaman ular menampilkannya sebagai tanggal mentah ("Berat · 2026-12-01"). Kalau mau dipakai, perlu kolomnya ditambah ke form dan diformat.
- Data ini contoh, ikut dihapus bersama ular demo saat data asli masuk.

## 2026-12-09 pembersihan data uji (acc Ferdy: "acc hapus semua, sama yg no rekening")
- Dihapus di Supabase asli: 15 ular (+20 baris snake_media), 4 pesanan (3 uji + PBP-5KCPSYH2 "jkdk") beserta turunannya, 1 akun pembeli (+ baris `pembeli`), `settings.rekening_list` dikosongkan ke `[]`.
- File storage dihapus lewat UI dashboard (SQL ke storage.objects ditolak): 8 file bucket `bukti`, 3 file bucket `media` (d8c2374e, 4be080aa, 83313ed9).
- Sengaja TIDAK disentuh: akun admin + admin_pengguna, FAQ, perawatan, gen (78), testimoni (3), settings lain, wilayah/ongkir, konten beranda, 1 pengeluaran contoh (expenses=1), file media `22a23f87…webp` (diunggah 2026-12-09 08:47 oleh Ferdy, tidak dipakai ular).
- Sisa: snakes=0 media=0 orders=0 users=1 (admin) pembeli=0 rek=[] bukti=0 media_obj=1 email_log=0.
- Publik dicek: /katalog dan beranda menampilkan "Belum ada ular" + tombol WA rapi, tanpa error konsol; FAQ/perawatan/kalkulator-gen 200.
- Catatan: rekening kosong berarti pembeli belum bisa transfer; isi rekening asli di /admin sebelum tayang.
- Susulan (acc Ferdy: "pengeluaran juga hapus"): tabel `expenses` dikosongkan (0 baris, bucket `nota` kosong). Sisa `expenses=0`.
- 2026-12-09 domain: Supabase Auth Site URL = https://www.presidenballpython.com; Redirect URLs ditambah https://www.presidenballpython.com/** (total 6, pbp-mocha dan pbp-pyton1 tetap). Site URL sebelumnya terbaca pbp-pyton1.vercel.app (bukan pbp-mocha). Tes login Google di domain baru menunggu Ferdy (origin Google Cloud + NEXT_PUBLIC_SITE_URL).

## 2026-12-10 batas video 50 MB + crop foto di admin (permintaan Ferdy)
- **Batas video 20 → 50 MB** (maksimal paket gratis Supabase). Tempat batas yang dicek: `lib/media.ts` (`BATAS_VIDEO_MB`, satu sumber untuk klien, route upload-url, route mock), pesan error klien/server memakai angka itu (klien menampilkan ukuran file admin), teks bantuan di FormUlar, PRD. Bucket `media`: migrasi `0172_video_50mb.sql`, SUDAH dijalankan di Supabase asli (media limit=52428800; bucket bukti/nota tetap 5 MB). Batas global Storage di dashboard: "fixed 50 MB" di Free, tidak perlu diubah. `serverActions.bodySizeLimit 2mb` tetap (aksi form hanya teks+URL, file tidak lewat sana). Temuan: `proxy.ts` menjaga /api/admin, sehingga body route mock terpotong di 10 MB (default Next); ditambah `experimental.proxyClientMaxBodySize: "55mb"`. Mode Supabase mengirim file langsung ke storage lewat URL bertanda, jadi tidak lewat Vercel.
- **Crop foto:** komponen baru `components/admin/PemangkasFoto.tsx` (modal: geser, zoom lewat slider, tombol +/-, gulir, cubit, tombol panah; Esc = lewati). Rasio 4:5 = kartu ular dan halaman detail (thumbnail persegi dan hero memakai object-cover dari 4:5, tetap rapi). Hasil potongan = webp 4:5 maks 1200x1500, TIDAK diperbesar melebihi piksel asli, dan itulah satu-satunya file yang diunggah (file asli di HP admin tidak diubah, tidak ada salinan asli di storage, jadi kuota 1 GB tidak bertambah dibanding dulu; foto ±50-150 KB). Pilihan "simpan pengaturan crop" ditolak: harus mengubah semua tempat tampil + skema, dan satu file hasil potongan lebih aman. FormUlar: tiap foto baru melewati dialog crop (multi-foto bergiliran "Foto 1 dari N", Lewati = tidak diunggah); tombol ikon crop di pojok tiap foto yang sudah ada untuk potong ulang (file lama tidak dihapus dari storage = yatim, sama seperti hapus foto sekarang).
- **Uji mock (localhost, admin mock):** video 54.6 MB ditolak dengan pesan benar; video 43 MB masuk utuh (byte identik); foto 3:2 di-zoom ~3x dan digeser → hasil webp 415x519 (rasio 0.8) sama persis dengan pratinjau; potong ulang foto lama jalan; multi-foto + Lewati jalan; dialog di atas menu bawah HP (lewat portal); tampilan 1280 px rapi.
- **Uji Supabase asli:** via service role (tanpa login admin) lewat jalur URL bertanda yang sama dengan browser: 43 MB DITERIMA (35 dtk), 54.6 MB DITOLAK ("exceeded the maximum allowed size"); file uji dihapus. Alur klik admin di Supabase asli belum diuji end-to-end (butuh login admin Ferdy).
- Catatan: di mode Supabase progres upload video tidak bergerak (supabase-js tak melaporkan progres), tampil "Mengunggah 0%" sampai selesai (±35 dtk untuk 43 MB). Perlu dicek di Chrome HP sungguhan (cubit untuk zoom) — baru diuji dengan mouse.
- Dev lokal: rute /admin/masuk 404 di `next dev` (peringatan "page files do not match any complete route" karena slot @modal di (panel)); produksi tidak terpengaruh. Untuk uji lokal saya memakai `deprecated.looseRouteMatching` SEMENTARA lalu dikembalikan. Perlu diperbaiki sesi lain bila dev admin dipakai.

## 2026-12-10 pembersih berkas yatim bucket `media` (permintaan Ferdy)
- **Lokasi:** Pengaturan > Aplikasi > **Penyimpanan** (`components/admin/pengaturan/TabPenyimpanan.tsx`, aksi `app/admin/(panel)/pengaturan/aksi-berkas.ts`, logika `lib/repo/berkas-yatim.ts`). Alur: tombol "Periksa berkas yatim" (hanya melihat: daftar nama, ukuran, tanggal, total) lalu "Hapus N berkas…" lalu konfirmasi "Ya, hapus". Tidak ada penghapusan otomatis.
- **Aturan keras "dipakai":** migrasi `0173_media_dipakai.sql` (SUDAH dijalankan di Supabase asli): fungsi `a_media_dipakai(nama[])` mencocokkan nama berkas dengan seluruh isi SETIAP tabel di skema public (kolom apa pun, jsonb foto induk/testimoni/pengaturan/konten, snake_media, poster video, dll) + metadata akun Auth. Satu sebutan saja = dipakai; kolom baru di masa depan otomatis terlindungi. Hanya admin atau service_role yang bisa memanggil (anon ditolak, diuji 42501). Berkas < 24 jam tidak disentuh; tanggal tak terbaca = dianggap baru; awalan `22a23f87` dilindungi permanen. Server menghitung ulang daftar yatim saat menghapus dan hanya menghapus nama yang masih yatim (daftar dari browser hanya pilihan). Penghapusan lewat Storage API (SQL ke storage.objects ditolak Supabase). Mode mock memakai public/uploads + isi .data/*.json.
- **Uji:** `scripts/uji-migrasi.mjs` (+stub auth.role/kolom metadata) 18/18: nama di tabel, jsonb induk, dan metadata akun dikenali; pembeli dan anon ditolak. UI mock: 4 berkas (yatim lama, dipakai, baru, dilindungi) → terdeteksi 1 yatim, hanya itu yang terhapus setelah konfirmasi. Supabase asli, mode lihat-dulu (service role, tanpa menghapus): bucket media berisi 3 berkas → **0 yatim**: 9815267e…jpg dan f39b7541…jpg DIPAKAI data, 22a23f87…webp DILINDUNGI. Alur klik admin di Supabase asli belum diuji (butuh login Ferdy).
- Ikon grup menu: ditambah `HardDrive` + grup Aplikasi di `FormPengaturan.tsx`.

## 2026-12-10 navigasi terasa lambat/freeze (permintaan Ferdy)
- **Penyebab utama:** fungsi Vercel jalan di `iad1` (Washington, dari header `x-vercel-id`), Supabase di Tokyo (`ap-northeast-1`). Tambah: query berantai dan tidak ada `loading.tsx` sama sekali.
- **Diubah:** `vercel.json` region `hnd1` (Tokyo); query dibuat paralel (`lib/repo/supabase.ts`, `transaksi.ts`, `keuangan.ts`, cek admin di `lib/auth.ts` + `proxy.ts`, Beranda, akun/[id], pengaturan); `sapu()` sekali per render; `loading.tsx` toko, katalog, detail ular, panel admin, slot `@modal` (tanpa ini kerangka admin tertahan); `components/Kerangka.tsx`.
- **Situs live SEBELUM** (curl dari Mac Ferdy, TTFB): beranda 2,4–2,9 dtk, katalog 1,6–2,1, FAQ 1,3, admin/masuk 1,9–2,3, lainnya 0,6–1,3. SESUDAH deploy (e151ac9, region sin1::hnd1, median 5x): beranda 0,64 dtk, katalog/FAQ/perawatan/kalkulator/pesanan/masuk/daftar 0,25–0,31, admin/masuk 0,80. Klik antar halaman di browser: kerangka ±20 ms, isi ±320 ms. Halaman admin berlogin di situs asli belum diukur.
- **Build produksi lokal + Supabase tiruan, jeda 150 ms/query:** beranda 629→329 ms, katalog 480→323, detail ular 643→329, admin/dashboard 654→494, admin lain 785–1100→490–646. Jeda 5 ms (server dekat DB): semua 11–34 ms (sebelumnya 11–57). Kerangka muncul ±20 ms sejak klik.
- Cek: tsc bersih, eslint 0 error (app/components/lib/proxy), node --test 80/80, transaksi-servis lolos, konsol browser bersih. Halaman admin diuji dengan sesi tiruan, bukan login asli.
- **Efek samping loading.tsx:** URL ular yang tidak ada/disembunyikan tetap menampilkan halaman "tidak ditemukan" tapi status HTTP 200 + noindex (dulu 404); redirect `/?status=…` dan redirect di /pesanan, /akun saat dibuka langsung kini lewat halaman (bukan 307).
- Tidak dikerjakan (dampak kecil): lazy-load JS, next/image untuk thumbnail admin, cache lintas request.

## 2026-12-10 login admin: logo + layar memuat (permintaan Ferdy)
- **Panel laptop /admin/masuk:** foto ular (`login-hero.jpg`) dan SVG taman diganti logo toko putih di tengah panel cokelat; chip angka tetap. `TamanLogin.tsx` dihapus; `public/brand/login-hero.jpg` dibiarkan (tidak dipakai lagi). Tampilan HP tidak berubah (memang tidak memakai gambar ular).
- **Layar memuat:** `components/admin/LayarMasuk.tsx` (+`layar-masuk.css`), terpasang di `app/admin/layout.tsx`; muncul hanya setelah login berhasil, hilang saat `<SiapAdmin/>` di dashboard terpasang (batas aman 10 dtk). Tanpa jeda buatan; reduced-motion = tanpa animasi.
- **Alur berubah:** `masukAksi` tidak lagi `redirect`, tetapi mengembalikan `sukses`, lalu `FormMasuk` `router.replace("/admin")`. Konsekuensi: tambah satu permintaan ke server saat login. `masuk/page.tsx` tidak mengalihkan bila request membawa header `next-action` (render ulang setelah cookie terpasang).
- **Uji:** build produksi, mode mock, Chrome (1440, 375, 1280 reduced-motion): salah password tidak memunculkan, berhasil muncul lalu hilang setelah isi dashboard ada, pindah menu tidak muncul, konsol bersih. Belum diuji dengan Supabase asli. Belum push/merge.
- Logo di situs hanya 256x86 px, jadi di panel besar sedikit lembut di layar retina; ganti bila ada berkas resolusi tinggi/SVG.
- **Susulan (Ferdy: "huruf 1 per 1 baru uler"):** layar memuat kini animasi logo: P, B, P utuh (SVG di `LayarMasuk.tsx`, digambar mengikuti `logo-pbp.png`) muncul satu per satu, lalu disapu logo asli dari kepala ke ekor ular. Total 1,5 dtk. **Layar sengaja ditahan minimal 1,6 dtk** (`ANIMASI_MS`) supaya animasi tidak terpotong; ini mengubah aturan awal "tanpa jeda" (reduced-motion tetap tanpa tahan). Bila logo diganti, bentuk huruf harus digambar ulang.
- **Susulan (Ferdy: logo buram saat ular masuk):** logo asli hanya 256x86, jadi dijiplak jadi vektor `public/brand/logo-pbp.svg` (`node scripts/buat-logo-svg.cjs`), dipakai di layar memuat dan panel masuk laptop; tempat lain tetap webp. Teks "Menyiapkan dashboard…" dihapus. Bila Ferdy punya berkas vektor asli, timpa SVG itu.

## 2026-12-10 kode diskon (permintaan Ferdy)
- **Admin:** menu baru **Diskon** (`/admin/diskon`): nama kode, potongan rupiah, tanggal mulai–sampai (WIB, keduanya ikut), jumlah pemakaian; bisa ubah, matikan, hapus.
- **Pembeli:** kolom "Kode diskon" + tombol Pakai di form order, booking, PO. Potongan tampil di ringkasan, halaman pesanan, tagihan, detail admin, nota, dan email.
- **Aturan:** potongan dari harga ular saja (ongkir tidak); DP dihitung dari harga setelah potongan; potongan harus lebih kecil dari harga ular. Pemakaian = pesanan yang tidak batal/kedaluwarsa (kuota kembali sendiri). Satu kuota dipakai per pesanan, tidak dibatasi per orang.
- **Data:** `orders.harga` = harga SETELAH potongan (keuangan/DP/refund otomatis ikut), plus `orders.diskon`, `kode_diskon`, `diskon_id`. Pengecekan akhir ada di `a_buat_transaksi` (`0180_diskon.sql`) supaya kuota tidak jebol.
- **`0180_diskon.sql` SUDAH dijalankan di Supabase asli** (2026-12-10, acc Ferdy, lewat SQL Editor): tabel + 3 kolom ada, RLS admin saja, anon ditolak, RPC hanya service_role, isi fungsi sama dengan repo. Kode diskon belum dicoba di situs asli (kode belum di-push).
- **Uji:** `scripts/uji/diskon.test.mjs`, `transaksi-servis.mjs`, `uji-migrasi.mjs` (PGlite), dan Chrome mode mock (order sampai halaman pesanan; booking/PO sampai potongan di ringkasan).

## 2026-12-10 jenis pakan + harga coret di form ular (permintaan Ferdy)
- Branch `claude/nostalgic-keller-c73794`. **BELUM di-push/merge, migrasi BELUM dijalankan di Supabase asli** (menunggu acc Ferdy).
- **URUTAN WAJIB:** jalankan `supabase/migrations/0174_pakan_jenis_harga_coret.sql` di Supabase asli DULU, baru push kode. Terbalik = admin gagal menyimpan ular.
- Isi: `snakes.pakan_jenis` (text[] frozen/live; revisi Ferdy: boleh dua-duanya, 0174 diubah sebelum pernah dijalankan di Supabase), `snakes.harga_coret` (check > harga), view `snakes_public` + 2 kolom. Komponen `components/HargaCoret.tsx` (kartu, hero 3 tema, detail + bar HP). Transaksi tidak diubah: tetap `harga`.
- Cek: uji-migrasi dari nol 2x (+7 cek 0174), tsc, eslint 0 error, node --test 80/80, transaksi-servis, next build; Playwright mode mock: validasi, simpan/kosongkan, form order hanya harga asli, 375 + 1280 di 3 tema tanpa geser samping dan tanpa error console. Sesi admin uji memakai cookie lokal sekali pakai (tanpa password); `.env.local` dan `.data` uji sudah dihapus.
- Daftar ular di admin tetap menampilkan harga asli saja (tidak diminta).
- 2026-12-10 **0174 SUDAH dijalankan di Supabase asli** (acc Ferdy, lewat SQL Editor): 2 kolom + 2 batasan ada, ikut di view publik, anon hanya baca; 10 ular tidak berubah; beranda, katalog, FAQ, admin/masuk situs asli 200. Sisa: gabung ke main + push (belum diminta).
- 2026-12-10 dashboard "Perlu tindakan": tombol Acc/Tolak diperkecil (46→32 px tinggi, sebaris di HP dan 1280); detail transaksi tidak diubah. Belum di-push.

## 2026-12-10 push + popup pasang di layar utama (acc Ferdy)
- **Sudah di-push** ke origin/main (744aace): jenis pakan, harga coret, tombol Acc/Tolak kecil; email nota sesi lain ikut tergabung. Local `main` di folder utama belum di-`git pull`.
- Popup pasang (`components/akun/PopupPasang.tsx`): saat pertama buka web (localStorage `pbp_pasang_dilihat`) dan setelah daftar akun. BELUM di-push.
- 2026-12-10 Popup pasang (fbc5cd5) digabung ke `main` LOKAL atas perintah Ferdy, **sengaja belum di-push ke GitHub**: push nanti sekalian dengan revisian dari chat lain.

## 2026-12-10 hapus riwayat transaksi (permintaan Ferdy)
- Tombol "Hapus transaksi" di detail transaksi admin, dengan konfirmasi. Hanya untuk selesai/batal/kedaluwarsa/retur, tanpa refund atau bukti ongkir yang menggantung.
- Hapus permanen: order + pembayaran, riwayat, ongkir tambahan, foto makan (cascade) dan berkas di bucket `bukti`. Angkanya ikut hilang dari laporan keuangan; kuota kode diskon yang dipakai kembali.
- Bila ular terjual lewat transaksi itu, ular disembunyikan (`tampil=false`) supaya tidak tampil Ready lagi.
- Tanpa migrasi. Uji: tsc, eslint, node --test 83/83, build produksi mode mock di salinan. Belum diuji di Supabase asli. Di-push ke main (acc Ferdy).
- Catatan: di `next dev`, `/admin/masuk` 404 (strict route matching + slot @modal); build produksi normal.

## 2026-12-10 QRIS (permintaan Ferdy)
- Pengaturan > Pembayaran: unggah foto QRIS; halaman bayar bisa pilih QRIS + unduh gambar. Disimpan sebagai entri di `settings.rekening_list` (field `qris`), **tanpa migrasi**.
- Diuji mode mock (375 & 1280, unduh, kirim bukti "Ke QRIS"). Belum diuji dengan Supabase Storage asli / HP asli. Digabung ke main dan di-push 2026-12-10 (acc Ferdy).

## 2026-12-11 ular sold tanpa harga di publik (permintaan Ferdy)
- `hargaTampil()` di `lib/status.ts`: kartu katalog, detail (termasuk bar HP dan deskripsi meta), dan hero 3 tema tidak menampilkan harga/harga coret untuk ular sold. Halaman pesanan/tagihan pembeli tetap menampilkan harga.
- Uji: tsc, eslint, node --test 83/83, mode mock (katalog, detail, beranda). Di-push ke main (acc Ferdy).

## 2026-12-12 SEO + notifikasi (permintaan Ferdy, sesi w-web baru) — BELUM dikerjakan
1. **SEO:** `sitemap.xml` + `robots.txt` (keduanya 404 di www.presidenballpython.com per 2026-12-12).
2. **Notifikasi admin saat ada order.** Sudah ada email admin (`lib/email/notif-order.ts`, tujuan `EMAIL_ADMIN` > email Profil admin > `EMAIL_BALASAN`); belum ada web push (tidak ada service worker). Tanyakan Ferdy bentuknya: notifikasi HP (web push) dan/atau cukup email.
3. **Notifikasi ular baru untuk customer yang punya akun.** Belum ada. Tanyakan channel (email / web push), dan kapan dipicu (otomatis saat ular tampil, atau tombol kirim di admin).

| Tahap | Estimasi (tebakan) | Aktual |
|---|---|---|
| SEO | ~10 mnt · ±50rb token | ±5 mnt · ±60rb token |
| Notifikasi (admin + ular baru) | ~45-90 mnt · ±300rb token | ±30 mnt · konteks sesi 195rb→295rb · kuota 5 jam 13%→21%, mingguan 6%→7% |

### 2026-12-12 SEO selesai (branch `claude/seo-notif`, worktree `.claude/worktrees/seo-notif`, commit b31c1ed; BELUM di-push/merge)
- `app/sitemap.ts`, `app/robots.ts`, `lib/situs.ts` (alamat dari `NEXT_PUBLIC_SITE_URL`, cadangan https://www.presidenballpython.com).
- Uji build produksi mode mock: robots dan sitemap tampil benar; ular yang disembunyikan hilang dari sitemap. Halaman pribadi/admin/API tidak masuk. Tidak perlu migrasi atau env baru.
- Kuota awal sesi: 5 jam 4% / mingguan 5% terpakai.

### 2026-12-12 keputusan notifikasi (Ferdy)
- Admin saat order: notifikasi HP (web push) + email. Customer saat ular baru: email + notifikasi HP.
- Dikirim lewat TOMBOL di admin (bukan otomatis). Customer bisa berhenti; bawaan aktif.

### 2026-12-12 notifikasi selesai (branch `claude/seo-notif`, commit fcb07a3 + perbaikan uji; BELUM di-push/merge, migrasi BELUM dijalankan)
- Admin: Pengaturan > Aplikasi > **Notifikasi** (nyalakan per perangkat); notifikasi HP untuk pesanan baru DAN bukti bayar masuk. Halaman Ular: kartu **Kabari customer** (pilih ular lalu kirim).
- Customer: kartu **Kabar ular baru** di /akun (saklar email + tombol notifikasi HP); link "Berhenti dikabari" di email → /berhenti. iPhone: web harus dipasang di layar utama.
- Email kabar dicicil: maks 70 per 24 jam (`KABAR_EMAIL_PER_HARI`), sisanya dikirim cron harian 09.00 WIB (butuh `CRON_SECRET` di Vercel).
- Baru: `0190_notifikasi.sql` (4 tabel, hanya server; ular yang sudah ada ditandai sudah dikabarkan), dependency `web-push`, `public/sw.js`.
- Uji: `scripts/uji/notif.mjs` 16/16 dua kali (Chrome asli, push lewat FCM; email mock); uji-migrasi 25/25, node --test 83/83, transaksi-servis, tsc, eslint 0 error, build. BELUM diuji: Supabase asli, email Resend asli, HP asli (terutama iPhone). Tidak ada review terpisah oleh u-review.
- **Urutan tayang (menunggu acc Ferdy):** (1) jalankan 0190 di Supabase asli; (2) isi `VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY` di Vercel (buat dengan `npx web-push generate-vapid-keys`; Ferdy sendiri yang tempel), cek `CRON_SECRET`; (3) merge ke main + push; (4) uji di HP asli.

### 2026-12-12 TAYANG (acc Ferdy: "Ya, tayangkan")
- `0190_notifikasi.sql` SUDAH dijalankan di Supabase asli (SQL Editor): 4 tabel ber-RLS, anon tidak bisa baca, 12 ular lama ditandai sudah dikabarkan. Konektor Supabase MCP tidak punya akses ke proyek ini.
- `claude/seo-notif` di-merge ke main dan di-push (67a4862). Situs asli: sitemap (17 URL), robots, sw.js, halaman utama 200.
- Belum dicek (butuh login/HP Ferdy): kunci VAPID terbaca di Vercel (Pengaturan > Notifikasi harus menampilkan tombol, bukan pesan "kunci belum diisi"), `CRON_SECRET`, notifikasi di HP asli, email Resend asli.

### 2026-12-12 keuangan + favicon (branch `claude/keuangan-logo`, BELUM di-push)
- Ferdy tanya kenapa omzet kotor − bersih cuma Rp80.000. Dicek di data asli: rumus benar (4 pesanan lunas Rp10.080.000, ongkir 4 x 20.000; modal 6.700.000 baru dipotong di laba kotor). Rumus TIDAK diubah; kartu ringkasan diberi keterangan rumus + angka potongannya.
- `app/favicon.ico` bawaan Next/Vercel diganti logo ular (dibuat `scripts/buat-ikon.mjs`); ikon metadata pakai `/ikon/ikon-192.png`.
- Menunggu acc Ferdy: push (atau ganti definisi omzet bersih).

### 2026-12-12 popup pasang di layar utama (branch `claude/keuangan-logo`, BELUM di-push)
- Popup otomatis di toko dan admin: paling sering seminggu sekali per perangkat, berhenti setelah "Sudah dipasang" (tafsiran atas permintaan Ferdy).
- Panduan pasang juga di menu titik tiga + footer toko, halaman Akun (sudah ada), dan Pengaturan admin > Aplikasi.
- Manifest admin terpisah (`app/manifest-admin.webmanifest`): ikon admin membuka `/admin`. Yang sudah memasang ikon toko perlu memasang ulang dari halaman admin.
- Catatan: `scripts/uji/akun.mjs` sudah usang (menunggu `/admin/ular` dan form ongkir lama), bukan akibat perubahan ini.

### 2026-12-12 TAYANG: keuangan, favicon, popup pasang, ejaan "Python"
- Ferdy acc: ganti "Phyton" → "Python" di web (menggantikan keputusan PRD "Phyton sengaja") dan push ke main.
- DB asli: `settings.pesan_wa_default` diperbarui; riwayat `email_log.subjek` dibiarkan. Folder proyek tetap `presiden-ball-phyton`.
- Sisa dari Ferdy: cek di HP, pasang ulang ikon admin, Google Search Console, link web di bio Instagram.

### 2026-12-12 ajakan notifikasi (branch `claude/popup-notif`, BELUM di-push)
- Ferdy: "notifikasi aplikasi pop up belum muncul" (ditafsirkan: ajakan menyalakan notifikasi). Dibuat `components/notif/PopupNotif.tsx` (admin + pembeli yang sudah masuk), seminggu sekali, menunggu popup lain ditutup.
- JSON-LD WebSite di Beranda supaya Google memakai nama "Presiden Ball Python". Judul/ikon lama di Google = cache; perlu Search Console.

### 2026-12-12 Google Search Console
- File `public/google6b2c59c850e2cd09.html` dan tag meta verifikasi sudah tayang di main (commit de3ae5b). Jangan dihapus. Ferdy klik Verifikasi, kirim sitemap.xml, minta pengindeksan.
- Branch `claude/popup-notif` (dbd05a5) masih menunggu acc.

### 2026-12-12 TAYANG: ajakan notifikasi + nama situs
- Ferdy acc; popup-notif digabung ke main dan di-push.
