# PRD — Presiden Ball Phyton (PBP) Webapp

Nov 30, 2026 · **v0.16 (admin; status di §14, perubahan di Changelog)** · @ferdy
Basis: v0.7 (acc Ferdy 2026-11-29). Perubahan ada di **Changelog** paling bawah. Desain acuan: §8.

---

## 1. Ringkasan

Web app toko online untuk **Presiden Ball Phyton (PBP)**, usaha jual beli ball python milik klien Ferdy. Pembeli melihat katalog, lalu **order**, **booking**, atau **PO**, dan bayar lewat transfer manual. **Semua pembelian diarahkan lewat web.** Admin (satu akun, klien) mengatur seluruh isi web dari panel sendiri.

- **Nama web:** Presiden Ball Python (2026-12-12: ejaan di web diganti dari "Phyton" supaya cocok dengan domain, Instagram, dan pencarian Google). Logo: `aset/logo-pbp.webp`. Tagline menyusul.
- **Tujuan bisnis:** semua listing, order, booking, dan tagihan pindah dari chat ke satu tempat yang rapi, dengan tampilan yang membuat PBP terlihat profesional.
- **Pengguna:** pembeli (tanpa akun), admin (satu akun, klien), Ferdy sebagai pembuat.
- **Stack:** Next.js (App Router) + Supabase (Postgres, Storage foto/video/bukti, Auth admin) + Tailwind. Repo di GitHub; deploy Vercel dan domain diurus Ferdy, bukan agent.

## 2. Masalah dan prinsip produk

Klien menjual lewat chat dan medsos. Foto, harga, status stok, booking, dan tagihan tersebar, sehingga sering muncul pertanyaan "masih ready?", salah hitung ongkir, dan lupa menagih sisa pembayaran.

1. **Satu ular, satu halaman.** Semua yang pembeli butuh (harga, status, berat, usia, foto, video) ada di satu tempat.
2. **Pembeli tidak perlu akun.** Isi data di halaman order, lalu lacak lewat link unik.
3. **Admin nyaris tidak menghitung.** Ongkir, DP, biaya makan, jatuh tempo, dan nominal refund dihitung sistem. Admin tinggal acc pembayaran.
4. **Status dihitung, bukan ditebak.** Status yang tampil ke pembeli diturunkan dari data transaksi lewat satu fungsi, jadi tidak ada ular "Ready" yang sebenarnya sudah dibooking (pelajaran status slot di KelolaKelas).
5. **Aesthetic dan clean, mobile-first.** Pembeli hampir semua membuka dari HP.

## 3. Alur utama

| Alur | Langkah pembeli | Langkah admin | Hasil |
| --- | --- | --- | --- |
| **Order (beli langsung)** | Pilih ular → isi data + wilayah → lihat total (harga + ongkir) → transfer → upload bukti | Acc bukti → kirim + isi resi → selesai | Ular Sold |
| **Booking** | Pilih DP 30–90% → isi data + wilayah → transfer DP → upload bukti | Acc DP → saat pembeli siap: ambil link tagihan (sisa + ongkir + biaya makan) dan kirim via WA → acc pelunasan → kirim | Ular Dibooking → Sold |
| **PO** | Pilih ular PO → isi data + wilayah → transfer DP PO (default 50%) → upload bukti | Acc DP → saat ular ready: ambil link tagihan (sisa + ongkir) dan kirim via WA → acc → kirim | Ular "PO · Dipesan" → Sold |

Order, booking, dan PO memakai **satu tabel `orders`** dengan kolom `tipe`. Pelunasan booking dan PO memakai **mekanisme link tagihan yang sama** (halaman 10), dan link itu **selalu bisa diambil/disalin ulang dari detail transaksi di admin**.

## 4. Peta halaman

Total **20 halaman utama**: 10 web utama (tanpa login, `/`) dan 10 admin (login, `/admin`). Beberapa halaman punya **sub-halaman/tab** (dirinci di §4.1–4.4) yang tidak dihitung sebagai halaman terpisah: `/pesanan` (form cari kode), `/admin/ular/baru`, tab Transaksi, tab Pengaturan, tab Konten.

Tabel di bawah adalah ringkasan. Rincian fitur per halaman ada di §4.1–4.4.

### A. Web utama

| No | Halaman | Isi | Fase |
| --- | --- | --- | --- |
| 1 | Beranda `/` | Hero sesuai tema (Konsep 3 / 4) dengan ular unggulan, katalog ringkas, blok Cara beli 3 langkah, testimoni + galeri "sudah terkirim", FAQ ringkas | 1 |
| 2 | Katalog `/katalog` | Kartu ular (foto, nama, morph, harga, status). Filter status, jenis kelamin, morph, rentang harga. Cari dan sort (terbaru, harga). Ular **Sold tampil di urutan paling akhir** (kecuali disembunyikan admin), foto grayscale, label SOLD, tombol order/booking nonaktif (WA tetap aktif) | 1 |
| 3 | Detail ular `/ular/[slug]` | Galeri foto/video, nama, harga, status, jenis kelamin, usia, berat, deskripsi. Badge: morph + het/pos het, CB/WC, garansi hidup, status makan. Cek ongkir (sesuai mode admin). Tombol **Order** (utama), **Booking**, **Diskusi WA** (pesan otomatis berisi nama + link ular). Ular PO: tombol **Pesan PO** menggantikan Order/Booking | 1 (tombol transaksi di Fase 2–3) |
| 4 | Kalkulator gen `/kalkulator-gen` | Pilih morph induk jantan dan betina → kemungkinan anak + persentase. Data dari backend. Label "perkiraan peluang" dan penanda gen berisiko (mis. lethal) | 4 |
| 5 | Tata cara merawat `/perawatan` | Artikel: kandang, suhu & kelembapan, pakan, ganti kulit, tanda sakit. Diedit admin | 4 |
| 6 | FAQ `/faq` | Garansi, pengiriman, pembayaran, aturan booking & PO, refund DP. Diedit admin | 4 (versi statis di Fase 3) |
| 7 | Order `/order/[slug]` | Ringkasan ular, form data pembeli, pilih wilayah (ongkir otomatis), total, instruksi transfer, upload bukti. Juga dipakai untuk **PO** (`?tipe=po`): bayar DP PO, ongkir dibayar saat pelunasan. Selesai: kode pesanan + link lacak | 2 |
| 8 | Booking `/booking/[slug]` | Pilih DP (opsi dari pengaturan), hitungan DP, estimasi biaya makan, aturan (maks 5 minggu, DP hangus bila lewat batas), form data + wilayah, transfer DP, upload bukti. Selesai: kode booking + link lacak | 3 |
| 9 | Lacak pesanan `/pesanan/[kode]` | Status, riwayat (dibuat, bukti masuk, dikonfirmasi, dikemas, dikirim + resi, selesai/retur), sisa tagihan, hitung mundur (batas bayar / masa booking), upload ulang bukti bila ditolak. Data pribadi disamarkan | 2 |
| 10 | Tagihan `/tagihan/[token]` | Link khusus pelunasan booking/PO: sisa harga + ongkir + biaya makan (booking), rincian minggu, instruksi transfer, upload bukti | 3 |

### B. Admin

| No | Halaman | Isi | Fase |
| --- | --- | --- | --- |
| 11 | Masuk `/admin/masuk` | Login email + password. Akun admin tunggal, tanpa lupa password dan tanpa pendaftaran | 1 |
| 12 | Dashboard `/admin` | Angka utama (ular ready, booking aktif, pembayaran menunggu konfirmasi, omzet bulan ini), booking hampir jatuh tempo (H-3), booking kedaluwarsa yang perlu refund, aksi cepat | 5 |
| 13 | Katalog ular `/admin/ular` | Daftar, cari, filter, ubah status dasar cepat, **tampilkan/sembunyikan** dari katalog, hapus | 1 (versi daftar sederhana) |
| 14 | Form ular `/admin/ular/[id]` | Nama, slug (otomatis dari nama, bisa diedit), morph + het/pos het, jenis kelamin, usia, berat (gram), harga, status dasar, estimasi PO, CB/WC, garansi, status makan, deskripsi, toggle tampil, **upload foto & video**, catatan internal (asal, induk, riwayat makan, kesehatan), tombol **Analisis AI** | 1 (AI di Fase 4) |
| 15 | Transaksi `/admin/transaksi` | Sub-halaman: Pembelian · Menunggu konfirmasi · PO · Booking. Filter, cari, acc/tolak pembayaran sekali klik | 2 (minimal) |
| 16 | Detail transaksi `/admin/transaksi/[id]` | Data pembeli, bukti bayar, riwayat, ubah status (dikirim + resi, selesai, batal), tombol WA siap kirim. Booking/PO: **buat, ambil, dan salin link tagihan** kapan saja, tombol **Refund** (lihat §5.5) | 2–3 |
| 17 | Pengaturan `/admin/pengaturan` | Rekening & bank, nomor WA, **ongkir: mode tampilan + tarif**, opsi DP booking, DP PO, biaya makan per minggu, durasi maks booking, durasi tahan | 2 (minimal: rekening, WA, ongkir) |
| 18 | Konten & data gen `/admin/konten` | Edit merawat, FAQ, testimoni + galeri terkirim, beranda; kelola dataset gen | 5 |
| 19 | Data penjualan `/admin/laporan` | Omzet kotor & bersih, jumlah terjual, rata-rata harga, per morph, per provinsi, order vs booking vs PO, konversi booking, tren bulanan; diagram batang/garis/donat, pilih periode, ekspor CSV/PDF | 5 |
| 20 | Keuangan `/admin/keuangan` | Dashboard keuangan lengkap. Tab: Ringkasan · Arus kas · Laba rugi · Pengeluaran · Titipan & piutang. Omzet kotor/bersih, laba kotor/bersih, margin, saldo per rekening, ekspor | 5 |

### 4.1 Elemen global

**Web utama (semua halaman 1–10)**
- **Header desktop:** logo, menu (Beranda, Katalog, Kalkulator gen, Perawatan, FAQ; menu aktif ditandai garis bawah tipis), link "Lacak pesanan", tombol **Chat WA**.
- **Header HP:** logo + tombol cari bulat. Tanpa hamburger: navigasi utama pindah ke navigasi bawah.
- **Navigasi bawah HP:** kapsul mengambang di dasar layar (mengikuti desain), 4 ikon: Beranda, Katalog, Lacak pesanan, Chat WA. Menu aktif berupa kapsul terang. Disembunyikan di halaman Order/Booking/Tagihan, diganti tombol bayar yang menempel di bawah. Konten diberi ruang bawah supaya tidak tertutup.
- **Footer:** satu baris tipis: logo, © tahun, link Lacak pesanan, FAQ, Aturan booking, WA, Instagram (bila diisi admin). Tanpa blok warna gelap.
- **Halaman 404:** "Halaman tidak ditemukan" + tombol ke Katalog.
- **SEO:** judul dan deskripsi per halaman, OG image per ular (foto cover).

**Admin (semua halaman 12–20)**
- **Navigasi:** sidebar di desktop, bar bawah di HP: Dashboard, Ular, Transaksi (badge jumlah menunggu konfirmasi), Keuangan, Laporan, Konten, Pengaturan. Di HP, menu yang tidak muat masuk ke tombol "Lainnya".
- Tombol **Lihat toko** (buka web utama) dan **Keluar**.
- Semua aksi yang menghapus atau membatalkan minta konfirmasi dulu.
- Setiap simpan/aksi memberi notifikasi singkat (berhasil/gagal).

### 4.2 Rincian web utama

**1. Beranda `/`**
- **Hero:** bentuknya mengikuti tema aktif (§8.1).
  - *Konsep 3:* teks kecil atas judul, judul serif dua warna, deskripsi, tombol **Lihat yang ready** + link **Cara booking**; di kanan **tiga kapsul tinggi bergradasi** berisi foto, nama, dan harga 3 ular unggulan. Di HP tombol "Lihat yang ready" ada di bawah tiga kapsul.
  - *Konsep 4:* blok gradasi mocha gelap → emas (sudut membulat; di HP blok atas dengan ujung bawah melengkung, header ada di dalamnya), judul krem + emas, tombol **Lihat yang ready** + **Cara booking**; di kanan kartu kaca **Ular unggulan** (foto, nama, harga + panah) dan kartu kecil mengambang **Baru masuk** (ular Ready terbaru). Di HP kartu unggulan punya tombol Order dan Booking.
  - Isi teks hero (teks kecil, judul, deskripsi) diedit admin. Klaim seperti "Captive bred" hanya ditulis bila memang berlaku.
- **Ular unggulan:** diambil dari ular dengan `unggulan_urutan` 1–3 (Konsep 3 memakai 3, Konsep 4 memakai nomor 1). Kosong → otomatis ular Ready terbaru.
- **Ular di Beranda:** 8 ular terbaru, lalu tombol "Lihat semua" ke `/katalog` (v0.12, v0.15).
- **Cara beli:** blok gradasi emas-beige → mocha dengan dua lingkaran garis tipis sebagai hiasan; judul serif dua warna "Tiga langkah, *tanpa ribet*.", tombol **Baca aturan booking** + link **Tanya via WA**; 3 kartu kaca putih bernomor serif miring (01–03). Desktop: kartu turun miring. HP: Konsep 3 kartu turun miring kecil, Konsep 4 kartu sejajar penuh.
- **Testimoni:** kartu geser (nama, kota, isi, foto).
- **Galeri sudah terkirim:** grid foto, tap untuk layar penuh.
- **FAQ ringkas:** pertanyaan yang ditandai admin "tampil di beranda" (maks 4) + link ke `/faq`.
- **Penutup:** ajakan chat WA.

**2. Katalog `/katalog`**
- **Cari:** nama atau morph.
- **Filter desktop:** baris chip status dengan jumlah (Semua, Ready, PO, Dibooking, Sold; aktif = kapsul mocha) + dropdown Jenis kelamin, Morph, Harga, Urutkan.
- **Filter HP:** kolom cari + tombol filter bulat (badge jumlah filter aktif) → panel filter dari bawah; status berupa **tab bergaris bawah** yang bisa digeser beserta jumlahnya; di bawahnya teks "Menampilkan X dari Y" + tombol urutkan.
- **Sort:** terbaru, harga termurah, harga termahal. Sold selalu di akhir apa pun sort-nya.
- Filter, sort, dan kata cari **tersimpan di URL** (bisa dibagikan, tidak hilang saat tombol back).
- **Kartu ular:** foto cover (4:5, sudut membulat, tanpa bingkai), pil status dengan titik warna + teks di pojok foto, nama (serif, satu baris, terpotong "…" bila panjang), jenis kelamin · berat (· het di desktop), harga, link "Detail →" (desktop). Ular tanpa foto memakai **placeholder gradasi sand** + ikon kamera. Sold: foto abu-abu dan pudar. Tap → detail.
- **Tanpa muat bertahap:** semua ular yang tampil dimuat sekaligus, termasuk Sold (v0.15).
- **Kosong:** hasil filter kosong → "Tidak ada ular yang cocok" + tombol reset filter. Katalog kosong total → "Belum ada ular, tanya stok via WA".

**3. Detail ular `/ular/[slug]`**
- **Breadcrumb:** Katalog › nama ular.
- **Galeri:** geser antar media, thumbnail, tap → layar penuh dengan zoom. Video tampil poster dulu, diputar saat diketuk, senyap default.
- **Info utama:** nama, morph + het, harga, label status, badge (CB/WC, garansi hidup, status makan).
- **Spesifikasi:** jenis kelamin, usia, berat (+ tanggal ukur), asal.
- **Deskripsi.**
- **Cek ongkir:** pilih wilayah → tampil berat dibulatkan × tarif = estimasi ongkir. Tarif kosong → "Tanyakan ongkir via WA".
- **Tombol aksi** sesuai status (§5.1), menempel di bawah layar HP.
  - Ditahan: "Sedang diproses pembeli lain. Bila tidak dibayar, ular kembali tersedia."
  - Dibooking: label "Dibooking" saja, sisa hari masa booking **tidak** ditampilkan di publik (Ferdy 2026-12-01).
  - PO: tampil estimasi tersedia.
- **Bagikan:** tombol salin link.
- **Ular lain:** 4 kartu ular Ready lain (morph mirip didahulukan).
- Slug tidak ada atau ular disembunyikan → 404.

**4. Kalkulator gen `/kalkulator-gen`**
- **Dua panel induk** (Jantan, Betina). Tiap panel: cari dan pilih gen (bisa lebih dari satu), lalu pilih bentuknya:
  - gen ko-dominan: *visual* atau *super*,
  - gen dominan: *visual*,
  - gen resesif: *visual*, *het*, atau *pos het (66%/50%)*.
  - Tidak memilih gen = Normal.
- **Contoh cepat:** 2–3 chip pasangan populer yang langsung mengisi panel.
- **Hitung** → daftar morph anak diurutkan dari peluang terbesar, dengan persentase dan bar.
- **Penanda risiko** (lethal/masalah kesehatan) di hasil terkait, dengan penjelasan singkat.
- Label "perkiraan peluang, bukan jaminan" selalu tampil.
- Tombol **Reset**.

**5. Tata cara merawat `/perawatan`**
- **Daftar isi** di atas (lompat ke bab): kandang, suhu & kelembapan, pakan, ganti kulit, tanda sakit (bab bisa ditambah admin).
- Tiap bab: judul, teks, gambar opsional.
- Tanggal terakhir diperbarui.
- Penutup: "Masih bingung? Tanya via WA".

**6. FAQ `/faq`**
- **Chip kategori:** Garansi, Pengiriman, Pembayaran, Booking, PO, Refund.
- **Cari** pertanyaan.
- Daftar pertanyaan dalam bentuk **accordion** (buka-tutup).
- Penutup: "Belum terjawab? Tanya via WA".

**7. Order `/order/[slug]`** (juga untuk PO, `?tipe=po`)
- **Langkah 1, Data pembeli**
  - Ringkasan ular (foto, nama, harga).
  - Form: nama*, no HP* (format 08/62, divalidasi), email (opsional), alamat dipecah: provinsi/wilayah*, kota/kabupaten* (pilihan), kelurahan/desa* (pilihan, semua kelurahan di kota itu), kecamatan* (terisi otomatis sesuai kelurahan), jalan/nomor/patokan*, RT*, RW*, kode pos* (provinsi atau Jawa/Luar Jawa sesuai mode).
  - Tombol **"Pakai lokasi saya"** di atas kolom alamat: mengisi alamat, kota, kode pos, dan wilayah dari lokasi terkini (§5.10). Pembeli tetap bisa mengedit semua kolom dan wajib mengisi nomor rumah/patokan sendiri. Ditolak atau gagal → form tetap diisi manual, tanpa menghalangi.
  - **Ringkasan biaya:**
    - Order: harga + ongkir (berat dibulatkan × tarif) = total.
    - PO: DP PO + sisa yang dibayar nanti + catatan "ongkir dibayar saat pelunasan".
  - Centang setuju syarat (batas bayar 24 jam, garansi, aturan PO bila PO).
  - Tombol **Buat pesanan**.
- **Langkah 2, Pembayaran**
  - Kode pesanan + tombol salin link lacak, dengan pesan "simpan link ini".
  - Hitung mundur batas bayar 24 jam.
  - Daftar rekening dengan tombol **salin no rekening** dan **salin nominal**.
  - Pilih **rekening tujuan** yang dipakai transfer, lalu upload bukti (pratinjau gambar, dikompres otomatis) → **Kirim bukti**.
  - Tombol "Upload nanti" (bisa dari halaman lacak).
- **Kondisi khusus:**
  - Ular sudah tidak Ready → pesan + kembali ke detail.
  - Ular keburu diambil pembeli lain saat submit → pesan jelas, data form tidak hilang.
  - Batas anti-iseng tercapai → pesan "Selesaikan pesanan sebelumnya dulu".

**8. Booking `/booking/[slug]`**
- Sama dengan Order (2 langkah), dengan tambahan di Langkah 1:
  - **Pilih DP:** chip 30%–90% → nominal DP dan sisa harga langsung terhitung.
  - **Simulasi biaya makan:** tabel minggu 1–5 (Rp15.000 s.d. Rp75.000) dan contoh total pelunasan.
  - **Aturan booking:** maks 35 hari sejak DP di-acc, biaya makan per minggu, DP hangus (tidak dikembalikan) bila lewat batas atau booking dibatalkan. Wajib dicentang.
  - Ongkir tampil sebagai **estimasi** (final saat tagihan).

**9. Lacak pesanan**
- **Sub-halaman `/pesanan`:** form masukkan kode pesanan → ke `/pesanan/[kode]`. Kode salah → "Pesanan tidak ditemukan".
- **`/pesanan/[kode]`:**
  - **Status besar** (warna + teks) dan penjelasan singkat langkah berikutnya.
  - Ringkasan ular dan biaya. Data pembeli disamarkan.
  - **Timeline riwayat** dari `order_events`.
  - **Hitung mundur:** batas bayar (menunggu pembayaran) atau sisa masa booking (dibooking).
  - **Aksi sesuai status:**
    - Menunggu pembayaran → upload bukti.
    - Bukti ditolak → alasan penolakan + upload ulang (batas baru 24 jam).
    - Link tagihan sudah dibuat → tombol **Bayar pelunasan**.
    - Dikirim → kurir + no resi + tombol salin resi.
  - Tombol **Chat WA** dengan kode pesanan otomatis di pesan.

**10. Tagihan `/tagihan/[token]`**
- Header: kode pesanan dan ular.
- **Rincian:** harga ular, DP sudah dibayar, sisa harga, ongkir (berat × tarif), biaya makan (n minggu × Rp15.000, booking saja), **total pelunasan**.
- Daftar rekening + tombol salin.
- Pilih rekening tujuan, upload bukti pelunasan.
- Setelah upload: status "Menunggu konfirmasi", lalu "Lunas".
- Token tidak berlaku (sudah dibuat ulang, kedaluwarsa, atau sudah lunas) → pesan + tombol WA + link ke halaman lacak.

### 4.3 Rincian admin

**11. Masuk `/admin/masuk`**
- Email, password (tombol tampil/sembunyi), tombol **Masuk**.
- Salah login → pesan umum ("Email atau password salah"), tanpa membedakan mana yang salah.
- **Tanpa lupa password dan tanpa halaman reset.** Hanya ada satu akun admin (klien). Email dan password dibuat sekali lewat skrip seed dari environment (`ADMIN_EMAIL`, `ADMIN_PASSWORD`), bukan diketik di kode yang masuk GitHub. Mengganti password = jalankan ulang skrip atau ubah di dashboard Supabase.
- Sudah login → langsung diarahkan ke dashboard.

**12. Dashboard `/admin`**
- **Kartu angka:** ular ready, booking aktif, menunggu konfirmasi, omzet bersih bulan ini. Tap kartu → halaman terkait (omzet → Keuangan).
- **Perlu tindakan** (daftar gabungan, paling mendesak di atas):
  - bukti menunggu konfirmasi (acc/tolak langsung dari sini),
  - booking H-3 (tombol WA pengingat),
  - booking kedaluwarsa yang belum direfund (tombol ke detail),
  - tahanan 24 jam yang hampir habis (tombol WA pengingat bayar).
- **Aksi cepat:** Tambah ular, Lihat transaksi, Lihat toko.
- Tidak ada tindakan → "Semua beres 👍".

**13. Katalog ular `/admin/ular`**
- Cari (nama, morph), filter (status tampil, status dasar, tampil/sembunyi), sort (terbaru, harga, nama).
- Tabel di desktop, kartu di HP: foto, nama, morph, harga, status, **toggle tampil**.
- Saklar tampil berlaku untuk **semua status, termasuk Sold**: admin menentukan ular mana yang muncul di katalog (v0.15).
- **Aksi per ular:** edit, ubah status dasar (tersedia ↔ po), tampil/sembunyi, duplikat (salin data tanpa media, untuk ular satu clutch), hapus (hanya bila belum punya transaksi).
- Tombol **Tambah ular**.
- Kosong → "Belum ada ular. Tambah ular pertama".

**14. Form ular `/admin/ular/baru` dan `/admin/ular/[id]`**
- **Identitas:** nama*, slug (otomatis dari nama, cek unik, bisa diedit), morph*, het/pos het, jenis kelamin*.
- **Fisik:** usia, berat gram* + tanggal ukur.
- **Penjualan:** harga*, status dasar, estimasi PO (wajib bila PO), CB/WC, garansi, status makan, toggle tampil, **urutan unggulan** (kosong / 1 / 2 / 3; satu nomor hanya untuk satu ular, memilih nomor yang sudah dipakai memindahkannya).
- **Media:** upload banyak foto/video sekaligus, progres upload, drag untuk mengurutkan, media pertama jadi cover, hapus, poster video dibuat otomatis.
- **Deskripsi:** kolom teks + tombol **Analisis AI** / **Buat ulang** (hasil AI ditandai "draft AI" sampai diedit atau disimpan).
- **Catatan internal:** asal, induk, riwayat makan, kesehatan (tidak tampil di web utama).
- **Modal:** harga beli atau biaya ular (opsional, internal). Dipakai untuk laba di halaman Keuangan. Ular hasil ternak sendiri boleh dikosongkan atau diisi perkiraan.
- **Tombol:** Simpan, Simpan & tambah lagi, Lihat di toko, Batal.
- Peringatan bila keluar dengan perubahan belum disimpan.
- Mode edit: ringkasan riwayat transaksi ular ini.

**15. Transaksi `/admin/transaksi`**
- **Tab (sub-halaman):** Pembelian · Menunggu konfirmasi · PO · Booking, masing-masing dengan badge jumlah.
- Di tiap tab: filter status (aktif, selesai, batal, kedaluwarsa), cari (kode, nama, HP), rentang tanggal.
- **Baris/kartu:** kode, ular, pembeli, tipe, nominal, status, waktu. Tap → detail.
- **Tab Menunggu konfirmasi:** pratinjau bukti langsung, tombol **Acc** dan **Tolak** (pilih alasan: nominal kurang, bukti buram, transfer belum masuk, lainnya + catatan).
- **Tab Booking:** kolom sisa hari, penanda H-3 dan kedaluwarsa.

**16. Detail transaksi `/admin/transaksi/[id]`**
- **Header:** kode, tipe, status, tombol WA ke pembeli.
- **Pembeli:** nama, HP (tap → WA), email, alamat lengkap + tombol salin (untuk label kirim).
- **Ular:** ringkas + link ke form ular.
- **Biaya:** harga, ongkir (snapshot), DP, biaya makan, total, sudah dibayar, sisa.
- **Pembayaran:** daftar bukti (gambar besar), acc/tolak + alasan.
- **Riwayat** dari `order_events`.
- **Progres pengiriman (setelah dibayar):** tombol berurutan **Dikemas** → **Dikirim** (isi kurir, resi, dan **ongkir aktual**) → **Selesai**. Dari Dikirim/Selesai ada tombol **Retur / klaim garansi** (§5.4). Juga: batalkan tahanan, batalkan transaksi.
- **Booking/PO:**
  - **Link tagihan:** pratinjau rincian → buat link → salin / kirim via WA. Link bisa diambil ulang kapan saja atau dibuat ulang (link lama otomatis mati).
  - **Refund:** nominal otomatis (§5.5), tombol WA ke pembeli, tombol "Tandai refund sudah dikirim" (hanya untuk PO gagal dan Retur/klaim garansi; booking tidak ada refund karena DP hangus).
- **Template WA siap kirim:** pesanan diterima, bukti ditolak (+ alasan), pembayaran diterima, sedang dikemas, resi, pengingat bayar, pengingat H-3, link tagihan, refund, retur/klaim garansi.
- **Catatan admin** (internal).

**17. Pengaturan `/admin/pengaturan`** (tab)
- **Pembayaran:** daftar rekening (bank, no rekening, atas nama), tambah/hapus/urutkan.
- **Kontak:** nomor WA, link Instagram/TikTok (opsional), pesan pembuka WA default.
- **Ongkir:**
  - Pilih mode tampilan (per provinsi / Jawa–Luar Jawa) dengan pratinjau tampilan pembeli.
  - Tabel tarif per provinsi, dengan tombol "isi semua Jawa" / "isi semua Luar Jawa".
  - Tarif kelompok Jawa dan Luar Jawa.
- **Booking & PO:** opsi DP booking, biaya makan per minggu, maks hari booking, DP PO.
- **Penahanan:** jam tahan menunggu bayar.
- **Tampilan:** pilih tema web utama, **Konsep 3** (default) atau **Konsep 4**, dengan gambar pratinjau masing-masing. Berlaku langsung untuk semua pengunjung tanpa deploy ulang.
- Simpan per tab. Catatan "berlaku untuk transaksi baru" di tab yang memengaruhi harga.

**18. Konten dan data gen `/admin/konten`** (tab)
- **Beranda:** teks kecil hero, judul (dua bagian: tegak + miring), deskripsi, teks 3 langkah Cara beli. Pilihan ular unggulan diatur dari form ular.
- **Perawatan:** daftar bab (tambah/urutkan/hapus), editor teks sederhana (markdown) + gambar + pratinjau.
- **FAQ:** item (pertanyaan, jawaban, kategori, centang "tampil di beranda"), urutkan.
- **Testimoni & galeri:** tambah (nama, kota, isi, foto), tampil/sembunyi, urutkan. **Testimoni berupa screenshot chat WA** (diunggah dari admin sebagai gambar; kolom `jenis` = teks | screenshot | foto) tampil sebagai kartu geser terpisah di Beranda, ketuk untuk layar penuh; admin diingatkan menyamarkan nomor HP/nama pembeli dan meminta izin. *(dicatat 2026-12-01, dibangun nanti di kelompok F)*
- **Data gen:**
  - daftar gen (cari, filter tipe pewarisan),
  - form gen (nama, tipe, kompleks alel, bentuk super, lethal, catatan risiko, sumber),
  - daftar aturan pengecualian,
  - tombol **Uji di kalkulator**.

**19. Data penjualan `/admin/laporan`**
- **Periode:** bulan ini, bulan lalu, 3/6/12 bulan, atau pilih tanggal.
- **KPI:** omzet kotor, omzet bersih, jumlah terjual, rata-rata harga, booking aktif, konversi booking, masing-masing dibanding periode sebelumnya.
- **Diagram:** tren omzet bulanan (garis), penjualan per morph (batang), order vs booking vs PO (donat), per provinsi (batang).
- **Tabel** transaksi lunas dalam periode.
- **Ekspor:** CSV (tabel) dan PDF (ringkasan + diagram).
- **Definisi:**
  - Omzet kotor dan omzet bersih mengikuti §5.9.
  - Konversi booking = booking lunas ÷ booking yang DP-nya di-acc.
- Halaman ini fokus ke **penjualan** (apa yang laku, ke mana, lewat jalur apa). Uang, laba, dan pengeluaran ada di halaman 20.

**20. Keuangan `/admin/keuangan`** (tab)
- **Periode** berlaku untuk semua tab: bulan ini, bulan lalu, 3/6/12 bulan, tahun ini, atau pilih tanggal.
- **Tab Ringkasan**
  - Kartu: omzet kotor, omzet bersih, laba kotor, laba bersih, margin laba bersih, masing-masing dibanding periode sebelumnya.
  - Kartu posisi saat ini: **uang titipan** (DP booking/PO aktif), **piutang** (sisa pelunasan booking/PO aktif), **refund belum selesai**.
  - Diagram: tren omzet bersih vs laba bersih per bulan (garis), komposisi omzet (harga ular / ongkir / biaya makan, donat), pengeluaran per kategori (batang).
  - Peringatan: "Modal belum diisi untuk N ular terjual" + link ke ular tersebut.
- **Tab Arus kas**
  - Tabel kronologis uang masuk dan keluar: tanggal, jenis (pembayaran, refund, ongkir aktual, pengeluaran), kode transaksi atau kategori, nominal, rekening.
  - Total masuk, total keluar, dan selisih periode itu.
  - Diagram masuk vs keluar per bulan (batang).
  - Ringkasan **per rekening toko**.
- **Tab Laba rugi**
  - Laporan bertingkat ala perusahaan: Pendapatan (penjualan ular, biaya makan, potongan refund, ongkir ditagih) → dikurangi ongkir aktual → **omzet bersih** → dikurangi modal ular terjual (HPP) → **laba kotor** → dikurangi beban operasional per kategori → **laba bersih**.
  - Tampil per bulan, dengan kolom perbandingan bulan sebelumnya.
- **Tab Pengeluaran**
  - Daftar pengeluaran: tanggal, kategori, nominal, catatan, foto nota, ular terkait (opsional).
  - Tambah, edit, hapus. Filter kategori dan cari.
  - Kelola kategori. Default: pakan, perlengkapan & kandang, listrik & utilitas, iklan & promosi, perawatan & obat, lain-lain.
  - Pembelian ular **tidak** dicatat di sini, tapi di kolom Modal pada form ular (supaya tidak terhitung dua kali).
- **Tab Titipan & piutang**
  - Daftar booking/PO aktif: kode, ular, pembeli, DP diterima, sisa harga, biaya makan berjalan, batas booking.
  - Daftar refund yang belum ditandai selesai + nominalnya.
- **Ekspor:** CSV per tab, PDF laporan laba rugi bulanan.

### 4.4 Catatan hasil cek halaman

Hal yang ditemukan saat merinci dan sudah ditambahkan di atas:
- Halaman lacak butuh **form masukkan kode** (`/pesanan`); kalau tidak ada, pembeli yang kehilangan link tidak bisa melacak.
- ~~Lupa password butuh halaman reset~~ → dibatalkan (v0.10): admin tunggal, akun dibuat skrip seed.
- Pengaturan butuh **link medsos** untuk footer dan **ganti password** admin.
- Ular satu clutch biasanya mirip, jadi ada **duplikat ular** supaya admin tidak mengetik ulang.
- Dashboard menampilkan **booking kedaluwarsa yang belum direfund**, supaya refund tidak terlupa.
- Laporan butuh **definisi omzet** yang jelas (omzet kotor dan bersih, §5.9).
- Dashboard keuangan butuh data yang sebelumnya tidak dicatat: **modal per ular**, **ongkir aktual** ke ekspedisi, **rekening tujuan** tiap pembayaran, dan **pengeluaran** operasional.

## 5. Aturan bisnis

### 5.1 Status ular

Admin hanya mengatur **status dasar** dan **visibilitas** di form ular. Status yang tampil ke pembeli **dihitung** oleh satu fungsi (`hitungStatusUlar`) dari status dasar + transaksi. Tidak ada tombol "ubah ke Dibooking/Sold" manual, karena semua pembelian lewat web.

**Status dasar (disimpan, diatur admin):** `tersedia` · `po`.

**Visibilitas (disimpan, diatur admin):** `tampil` (ya/tidak). Ular yang disembunyikan tidak muncul di web utama, apa pun statusnya. Default: tampil.

**Status tampil (dihitung), urutan prioritas dari atas:**

| Status tampil | Kondisi | Tampil di katalog | Tombol |
| --- | --- | --- | --- |
| Sold | Ada order lunas atau pelunasan booking/PO yang sudah di-acc | Paling akhir, foto grayscale, label SOLD | Hanya WA |
| Dibooking | Booking dengan DP di-acc dan belum kedaluwarsa | Label "Dibooking" + sisa hari | Hanya WA |
| PO · Dipesan | Ular PO dengan DP di-acc | Label "PO · Dipesan" | Hanya WA |
| Ditahan | Ada order/booking/PO menunggu pembayaran atau menunggu konfirmasi | Label "Diproses" | Hanya WA |
| PO | Status dasar `po`, belum ada pemesan | Label PO + estimasi tersedia | Pesan PO, WA |
| Ready | Status dasar `tersedia`, tidak ada transaksi aktif | Normal | Order, Booking, WA |

**Hapus ular:** ular yang belum pernah punya transaksi bisa dihapus permanen (dengan konfirmasi). Ular yang sudah punya transaksi hanya bisa **disembunyikan**, supaya riwayat dan laporan penjualan tetap utuh.

### 5.2 Penguncian (stok 1)

Satu ular = satu barang unik. Pemesan pertama mengunci ular.

- Batas bayar **24 jam** sejak transaksi dibuat (bisa diatur admin). Lewat batas tanpa bukti → transaksi **Kedaluwarsa**, ular kembali Ready.
- Begitu bukti diupload, hitung mundur **berhenti**; ular tetap Ditahan sampai admin acc atau tolak.
- **Bukti ditolak** (admin klik "Tolak" karena bukti tidak valid: nominal kurang, foto buram, atau transfer tidak masuk ke rekening) → transaksi kembali "Menunggu pembayaran" dengan batas baru 24 jam sejak penolakan. Pembeli melihat alasan penolakan di halaman lacak dan bisa upload ulang.
- Pembuatan transaksi lewat **satu fungsi database (RPC) dengan row lock** pada ular: cek transaksi aktif, kedaluwarsakan yang sudah lewat batas, baru buat transaksi baru. Ini mencegah dua pembeli mengunci ular yang sama di detik yang sama.
- **Anti-iseng:** maksimal 2 transaksi menunggu pembayaran per nomor HP dan per IP, supaya satu orang tidak bisa mengunci banyak ular selama 24 jam. Admin bisa membatalkan tahanan manual.

### 5.3 Ongkir

`ongkir = ceil(berat_gram / 1000) × tarif_wilayah`, minimal 1 kg. Contoh: 1.250 g → 2 kg → 2 × tarif. **Tarif sudah termasuk biaya packing/box**, tidak ada biaya packing terpisah.

- Dua mode, admin memilih yang tampil: **per provinsi** atau **kelompok pulau** (Jawa / Luar Jawa).
- Seluruh provinsi + penanda Jawa/Luar Jawa sudah di-seed. Admin hanya mengisi tarif dan memilih mode.
- Transaksi menyimpan **snapshot** berat, tarif, dan ongkir saat dihitung. Perubahan tarif hanya berlaku untuk transaksi baru.
- **Order langsung:** ongkir dihitung saat order dibuat.
- **Booking/PO:** wilayah dipilih saat booking/PO dibuat (tampil sebagai estimasi). Ongkir final **dihitung ulang saat link tagihan dibuat**, memakai berat terbaru (ular bisa bertambah berat) dan tarif saat itu.
- Bila tarif wilayah belum diisi admin, cek ongkir menampilkan "Tanyakan ongkir via WA" dan order tidak bisa dilanjutkan untuk wilayah itu.

### 5.4 Order

`Menunggu pembayaran → Menunggu konfirmasi → Dibayar → Dikemas → Dikirim → Selesai`. Cabang: `Batal`, `Kedaluwarsa`, `Retur`. Transfer manual, dikonfirmasi admin, tanpa payment gateway. Booking dan PO memakai urutan yang sama setelah pelunasan di-acc. Setiap perubahan tercatat di `order_events` dan tampil di halaman lacak.

**Retur / klaim garansi hidup**
- Klaim diurus lewat WA. Admin menekan **Retur / klaim garansi** di detail transaksi (dari status Dikirim atau Selesai), mengisi alasan dan **nominal refund** (default: total yang sudah dibayar pembeli, bisa diubah), lalu mengirim template WA. Transfer refund dilakukan admin sendiri; setelah itu admin menandai "Refund selesai".
- Status transaksi menjadi `Retur`. Ular **tetap Sold** (tidak kembali ke katalog); bila ular kembali dalam kondisi baik, admin bisa memilih "Kembalikan ke katalog" sehingga ular Ready lagi.
- Di Keuangan (§5.9) pendapatan transaksi itu dibatalkan dan refund dicatat sebagai kas keluar, sehingga transaksi retur **tidak menghasilkan untung**; modal ular (bila diisi) tetap tercatat sebagai beban/rugi.

### 5.5 Booking

1. Pembeli memilih DP 30–90% (kelipatan 10) **dari harga ular saja**, transfer, upload bukti. Admin acc → ular Dibooking.
2. **Masa booking mulai saat DP di-acc** (`booking_mulai`), berakhir `booking_mulai + 35 hari` (bisa diatur admin).
3. **Biaya makan Rp15.000 per minggu** (bisa diatur), dihitung `ceil(hari_berjalan / 7)`, minimal 1 minggu. Contoh: hari ke-1 s.d. 7 = 1 minggu, hari ke-10 = 2 minggu. Maksimal 5 × Rp15.000 = Rp75.000. Dibayar saat pelunasan.
4. Saat pembeli siap melunasi, admin membuat **link tagihan** (sisa harga + ongkir + biaya makan) dari detail transaksi, lalu mengirimnya via WA. Nominal biaya makan **dibekukan saat link dibuat**. Link berlaku sampai batas booking dan bisa diambil/disalin ulang kapan saja dari admin.
5. **Kedaluwarsa:** lewat batas tanpa pelunasan → booking Kedaluwarsa, ular kembali Ready, **DP hangus** (keputusan Ferdy 2026-11-30): tidak ada refund booking.
   - Refund hanya untuk PO gagal dan Retur/klaim garansi; transfer refund diurus admin sendiri lewat WA (rekening pembeli ditanyakan di chat, tidak disimpan di sistem).
   - Di detail transaksi booking yang kedaluwarsa/batal tampil keterangan "DP hangus" dan tombol WA pemberitahuan; tombol **Refund** tidak muncul untuk booking.
6. Pengingat H-3: muncul di dashboard admin dengan tombol WA siap kirim.
7. Aturan ini (termasuk DP hangus) tertulis di halaman booking dan FAQ.

### 5.6 PO

1. Ular berstatus dasar `po` punya **estimasi tersedia** (tanggal atau teks, mis. "pertengahan Januari").
2. Pembeli bayar DP PO (default 50% dari harga, bisa diatur), transfer, upload bukti. Admin acc → "PO · Dipesan".
3. Tidak ada biaya makan dan tidak ada batas 5 minggu.
4. Saat ular ready, admin membuat link tagihan (sisa harga + ongkir) dari detail transaksi dan mengirimnya via WA. Link bisa diambil ulang kapan saja.
5. Bila PO gagal dari sisi toko (ular tidak jadi ada), DP **dikembalikan utuh** lewat tombol Refund yang sama.

### 5.7 Analisis AI ular (admin)

Meniru pola Journalyze (`useNewsAI` + `/api/ai-proxy`): owner mengisi dulu, AI dipanggil hanya saat tombol diklik.

1. Owner mengisi nama/morph (opsional jenis kelamin, usia, berat, asal) → klik **Analisis AI**. Tanpa klik, tidak ada panggilan.
2. Server memanggil **Gemini** dengan prompt tetap. Hasil: penjelasan singkat (ciri visual morph, sifat/gen, catatan perawatan, nilai/kelangkaan), bahasa Indonesia, nada toko.
3. Hasil masuk ke deskripsi sebagai **draft**, bisa diedit. Ada tombol "Buat ulang" (melewati cache).
4. **Cache per morph** (hash nama morph yang dinormalisasi). Karena cache per morph, hasil berisi penjelasan morph secara umum, bukan ular tertentu.
5. **Batas pemakaian mengikuti kuota Gemini**, tidak ada batas tambahan di aplikasi. Kalau kuota habis (error 429), tampil pesan "Kuota AI habis, coba lagi nanti" dan form tetap bisa disimpan manual.
6. `GEMINI_API_KEY` hanya di server (tanpa `NEXT_PUBLIC_`), route mengecek sesi admin. Tidak disimpan di browser atau kode. `.env.example` berisi `GEMINI_API_KEY=` kosong.
7. AI gagal atau key kosong → form tetap bisa disimpan dengan deskripsi manual, pesan error ramah, tanpa deskripsi palsu.
8. Prompt melarang mengarang klaim kesehatan/gen ular tertentu. Owner yang memutuskan isi akhir.

### 5.8 Kalkulator gen

**Sumber data**
- File utama: `aset/data/ball-python-genes.json` (78 gen, kompleks allelic, kombinasi letal, daftar sama-morph).
- Kalau kurang lengkap, agent menambah sendiri dan **mencatat sumber per gen** di kolom `sumber`.

**Cara hitung**
1. Morph induk dipecah jadi daftar gen (mis. "Pastel Clown het Pied" → Pastel, Clown visual, Pied het).
2. Tiap gen dihitung terpisah memakai Punnett sesuai tipe pewarisannya: resesif, ko-dominan/incomplete dominant (punya bentuk super), atau dominan.
3. Gen dalam satu **kompleks alel** (mis. kompleks BEL) diperlakukan sebagai satu lokus, jadi kombinasinya dihitung bersama.
4. Hasil per gen dikalikan untuk dapat peluang tiap kombinasi anak, lalu digabung bila namanya sama (daftar sama-morph).
5. Tabel `pairing_rules` dicek terakhir, hanya untuk **pengecualian**: kombinasi letal, nama visual khusus (super/nama kombinasi), dan catatan risiko.

**Tampilan hasil**
- Daftar kemungkinan anak diurutkan dari peluang terbesar, dengan persentase dan nama morph.
- Penanda risiko (lethal/masalah kesehatan) tampil jelas di hasil yang terkait.
- Label "perkiraan peluang, bukan jaminan" selalu tampil.

### 5.9 Keuangan

Ada dua sudut pandang yang dipisah supaya angkanya tidak membingungkan:
- **Arus kas:** kapan uang benar-benar masuk dan keluar rekening.
- **Laba rugi:** kapan penjualan diakui sebagai pendapatan.

**Rumus**

| Istilah | Rumus |
| --- | --- |
| Omzet kotor | Total dari transaksi lunas: harga ular + ongkir yang ditagih + biaya makan, ditambah DP booking yang hangus (kedaluwarsa/batal) |
| Omzet bersih | Omzet kotor − ongkir aktual yang dibayar ke ekspedisi (bila ongkir aktual belum diisi, dianggap sama dengan ongkir yang ditagih) |
| Laba kotor | Omzet bersih − modal ular yang terjual (modal kosong = 0, dan ditandai di peringatan) |
| Laba bersih | Laba kotor − pengeluaran operasional dalam periode |
| Margin | Laba bersih ÷ omzet bersih |

**Kapan diakui**
- Pendapatan diakui saat transaksi **lunas**: order di-acc, atau pelunasan booking/PO di-acc. Tanggalnya = tanggal acc.
- DP booking/PO yang belum lunas = **uang titipan**, belum dihitung omzet.
- Booking kedaluwarsa atau batal: seluruh DP hangus diakui sebagai pendapatan pada tanggal kedaluwarsa/batal; tidak ada refund.
- PO gagal: DP keluar utuh sebagai refund, tidak ada pendapatan.
- Retur / klaim garansi: pendapatan transaksi itu dibatalkan pada tanggal retur (baris "Retur" di laba rugi), refund keluar sebagai kas; modal ular tetap menjadi beban, jadi transaksi itu rugi sebesar modal (+ ongkir aktual).

**Arus kas**
- Kas masuk = semua pembayaran di-acc (penuh, DP, pelunasan), pada tanggal acc, dicatat ke rekening tujuan yang dipilih pembeli.
- Kas keluar = refund + ongkir aktual + pengeluaran operasional.

### 5.10 Isi alamat dari lokasi terkini

Berlaku di form Order, PO, dan Booking (halaman 7 dan 8).

1. Pembeli menekan **"Pakai lokasi saya"**. Browser meminta izin lokasi (`navigator.geolocation`, hanya jalan di HTTPS dan localhost).
2. Koordinat dikirim ke route server `/api/lokasi` yang melakukan **reverse geocoding** lewat penyedia yang dipilih di env (`GEOCODER=nominatim` default; `google` bila `GOOGLE_MAPS_API_KEY` diisi). Nominatim (OpenStreetMap) gratis tanpa kunci, tetapi wajib dipanggil dari server dengan User-Agent yang jelas, maksimal 1 permintaan per detik, dan tanpa autocomplete.
3. Hasil dipetakan ke form: jalan/kelurahan/kecamatan → alamat (draf), kota/kabupaten → kota, kode pos → kode pos (kosong bila tidak ada), provinsi → wilayah. Nama provinsi dicocokkan ke tabel `regions` lewat normalisasi nama (mis. "Daerah Khusus Jakarta" = DKI Jakarta, "Daerah Istimewa Yogyakarta" = DI Yogyakarta). Tidak cocok → wilayah dibiarkan kosong untuk dipilih manual.
4. Ongkir langsung dihitung ulang setelah wilayah terisi (§5.3).
5. Hasil adalah **perkiraan**: tampil label "Cek dulu alamatnya" dan tidak pernah dikirim otomatis. Akurasi level jalan di Indonesia sering kurang; kota dan provinsi umumnya benar.
6. Izin ditolak, GPS mati, koneksi gagal, atau kuota penyedia habis → pesan ramah ("Lokasi tidak bisa dibaca, isi manual saja"), form tetap normal.
7. Koordinat tidak disimpan (§7). Hasil dicache singkat per koordinat yang dibulatkan supaya tidak membebani penyedia.

## 6. Skema data

| Tabel | Kolom utama | Catatan |
| --- | --- | --- |
| `snakes` | id, slug (unik), nama, morph, het_info, jenis_kelamin, usia, berat_gram, berat_diukur_pada, harga, status_dasar (tersedia/po), tampil, unggulan_urutan (1–3, null), po_estimasi, asal (CB/WC), garansi, status_makan, deskripsi, catatan_internal, modal, dibuat_pada | Status tampil dihitung (§5.1). `catatan_internal` dan `modal` hanya untuk admin |
| `snake_media` | id, snake_id, tipe (foto/video), url, poster_url, urutan | `poster_url` untuk thumbnail video |
| `orders` | id, kode (acak, unik), snake_id, tipe (order/booking/po), status, nama, hp, email (opsional), alamat, kota, kode_pos, wilayah_mode, wilayah_kunci, harga, berat_gram_snapshot, tarif_snapshot, ongkir, dp_persen, dp_nominal, biaya_makan, total, batas_bayar, booking_mulai, booking_batas, token_tagihan, token_tagihan_dibuat, kurir, no_resi, ongkir_aktual, refund_nominal, refund_pada, retur_alasan, retur_pada, catatan_admin, dibuat_pada | Harga dan ongkir adalah snapshot. Kolom `status` hanya salinan untuk filter |
| `order_events` | id, order_id, jenis (dibuat/bukti_masuk/acc/ditolak/dikemas/dikirim/selesai/batal/kedaluwarsa/retur/refund), catatan, dibuat_pada | Sumber riwayat di halaman lacak dan admin |
| `payments` | id, order_id, jenis (penuh/dp/pelunasan), nominal, bukti_path, status (menunggu/acc/ditolak), alasan_tolak, rekening_tujuan, dikonfirmasi_pada | Bukti di bucket privat |
| `regions` | kode, provinsi, pulau (jawa/luar_jawa) | Seed, tidak diedit admin |
| `shipping_rates` | jenis (provinsi/kelompok), kunci, tarif_per_kg | Diedit admin, sudah termasuk packing |
| `settings` | rekening_list (JSON: bank, no, atas_nama, urutan), wa, pesan_wa_default, instagram, tiktok, ongkir_mode, dp_opsi, po_dp_persen (50), biaya_makan_mingguan (15000), booking_maks_hari (35), tahan_jam (24), tema_tampilan (konsep3/konsep4, default konsep3) | Satu baris |
| `genes` | id, nama, tipe_pewarisan, kompleks_alel, super_form, lethal, catatan_risiko, sumber | Dataset gen |
| `pairing_rules` | gen_a, gen_b, hasil (JSON), catatan | Hanya pengecualian |
| `ai_cache` | morph_hash, hasil, dibuat_pada, jumlah_pakai | Cache AI |
| `content` | kunci (beranda/merawat), isi (JSON/markdown), diubah_pada | Konten teks beranda dan bab perawatan |
| `faqs` | id, pertanyaan, jawaban, kategori, tampil_beranda, urutan | Item FAQ |
| `expenses` | id, tanggal, kategori_id, nominal, catatan, nota_path, snake_id (opsional), dibuat_pada | Pengeluaran operasional, hanya admin |
| `expense_categories` | id, nama, urutan | Kategori pengeluaran, bisa ditambah admin |
| `testimonials` | id, nama, isi, foto_url, kota, urutan, tampil | Testimoni + galeri terkirim |

**Satu sumber kebenaran:** status ular, status transaksi aktif/kedaluwarsa, sisa hari booking, biaya makan, dan nominal refund dihitung oleh fungsi tunggal (di Postgres atau `lib/`) yang dipakai web utama dan admin. Kolom status di tabel hanya salinan untuk filter dan diperbarui oleh fungsi yang sama.

## 7. Keamanan

- **RLS aktif di semua tabel.** Anon hanya boleh membaca ular lewat view `snakes_public` (yang `tampil = true`, tanpa `catatan_internal` dan `modal`), `snake_media`, `regions`, `shipping_rates`, `content`, `testimonials` (yang tampil), dan kolom publik `settings`.
- **`orders`, `payments`, `expenses`, dan semua data keuangan tidak bisa dibaca anon.** Semua akses pembeli lewat route server yang memvalidasi kode/token, lalu mengembalikan data yang perlu saja.
- **Kode lacak acak** minimal 10 karakter tanpa huruf mirip (mis. `PBP-7K3QX9M2`), bukan nomor urut. **Token tagihan** terpisah, acak 32 karakter, bisa dibuat ulang (yang lama otomatis tidak berlaku).
- Halaman lacak **menyamarkan data pribadi** (HP `0822****4495`, alamat hanya kota/provinsi).
- **Upload bukti:** bucket privat, hanya jpg/png/webp/heic, maks 5 MB, nama file acak, dikompres di browser sebelum upload. Admin melihat lewat signed URL.
- **Upload media ular:** hanya admin. Foto dikompres/di-resize, video maks 50 MB (batas paket gratis Supabase) dan 2 video per ular dan diputar senyap tanpa autoload berat.
- **Admin:** Supabase Auth, satu akun yang dibuat skrip seed dari env (password tidak boleh ditulis literal di kode atau git), pendaftaran dimatikan, semua route `/admin` dan `/api/admin/*` mengecek sesi di server (middleware).
- **Rate limit:** pembuatan transaksi dan upload bukti dibatasi per IP/HP (§5.2). Route `/api/lokasi` (§5.10) juga dibatasi per IP.
- **Lokasi pembeli:** koordinat GPS hanya dipakai sesaat di browser dan route server untuk mencari alamat; **tidak disimpan** di database atau log. Yang tersimpan hanya teks alamat yang sudah dicek dan diedit pembeli.
- **Secrets:** hanya di environment. `.env.example` berisi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY` (semua kosong).

## 8. Tampilan

**Acuan desain:** kanvas desain PBP (claude.ai, privat milik Ferdy): artboard **Konsep 3 mocha** (desktop + HP) dan **Konsep 4 putih** (desktop + HP). Konsep lain di kanvas (v2, Glass) hanya arsip, jangan diikuti. Karena agent tidak bisa membuka kanvas privat, keempat artboard sudah diekspor jadi **HTML statis** di repo (buka langsung di browser; logo diambil dari `aset/logo-pbp.webp`):

- `aset/desain/konsep3-desktop.html`, `aset/desain/konsep3-hp.html`
- `aset/desain/konsep4-desktop.html`, `aset/desain/konsep4-hp.html`

File ini acuan visual, bukan kode produksi: susun ulang jadi komponen Next.js + Tailwind (data ular di dalamnya hanya contoh). Bila teks PRD dan file desain berbeda, **file desain yang diikuti untuk tampilan**, PRD untuk perilaku dan data.

### 8.1 Dua tema, dipilih admin

Web utama punya dua tema yang dipilih di **Pengaturan › Tampilan** (`settings.tema_tampilan`, default `konsep3`). Keduanya memakai komponen yang sama; yang berbeda hanya:

| Bagian | Konsep 3 (default) | Konsep 4 |
| --- | --- | --- |
| Latar halaman | Krem bergradasi lembut (#FBF3E4 → #F6EDDF), di HP ditambah semburat krem keemasan dan sand | Putih dengan semburat gradasi sand/beige tipis di sisi kiri, kanan, dan bawah |
| Hero desktop | Teks di kiri, **tiga kapsul tinggi bergradasi** (ular unggulan 1–3) di kanan | **Blok gradasi mocha gelap → emas**, teks krem + emas di kiri, kartu kaca ular unggulan + kartu "Baru masuk" di kanan |
| Atas HP | Header terang bergaris tipis, hero teks, tiga kapsul kecil, tombol "Lihat yang ready" | Blok gradasi gelap → emas dengan header kaca di dalamnya, hero teks, kartu unggulan + tombol Order/Booking |
| Cara beli HP | Kartu langkah turun miring | Kartu langkah sejajar penuh |

**Tema ke-3** (`konsep5`, di admin bernama "Konsep 3"; dua kolom di atas = "Konsep 1" dan "Konsep 2"). Acuan `aset/tampilan-baru/desain1-desktop.html` dan `desain1-hp.html`, hanya untuk bagian yang memang berbeda antar tema: latar putih polos; hero blok cokelat tua selebar layar (header di dalamnya, teks krem + emas, kartu kaca ular unggulan dengan tombol Order/Booking), komponen `HeroKonsep5`. Cara beli dan menu titik tiga sama dengan Konsep 1. Font, warna di luar hero, kartu katalog, dan nav acuan tidak dipakai (menunggu keputusan Ferdy). Skema: migrasi 0171.

Implementasi: tema dibaca di server (layout root) lalu dipasang sebagai `data-tema` di `<html>`; warna latar lewat CSS variable, hero lewat komponen `HeroKonsep3` / `HeroKonsep4`. Tanpa flash tema salah dan tanpa deploy ulang saat admin mengganti tema.

### 8.2 Palet (mocha & beige)

| Token | Hex | Pakai untuk |
| --- | --- | --- |
| `mocha-900` | #553714 | Teks utama, judul, tombol utama (gradasi #7A5636 → #553714) |
| `mocha-700` | #755234 | Teks sekunder, ikon |
| `mocha-500` | #8E6D4E | Aksen judul miring (hanya teks besar), nomor langkah |
| `taupe` | #B59A7C | Gradasi |
| `sand` | #E0D1BA | Garis tipis, border input/chip, gradasi |
| `linen` | #EBDECE | Gradasi, teks di atas mocha |
| `krem` | #FBF3E4 | Latar Konsep 3, teks di atas latar gelap |
| `putih-hangat` | #FFFDF9 | Kartu, input, chip |
| `emas` | #F2CF98 | Teks aksen di atas latar gelap (Konsep 4) |
| `zaitun` | #5B6A36 | Titik status Ready |
| `karamel` | #8A5422 | Titik status PO |
| `bata` | #A3402E | Error dan aksi hapus |

- **Gradasi Cara beli / blok emas:** `linear-gradient(125deg, #F3DFB8, #C9AE84 42%, #AB9065 64%, #765939)` + semburat radial #FBEBCA (kiri atas) dan #684B2D (kanan bawah).
- **Gradasi hero Konsep 4:** `linear-gradient(115deg, #553714, #6E4B2B 34%, #9C7D58 62%, #D9BF93)` + semburat #F6E2BC (kanan atas) dan #3E260C (kiri bawah).
- **Kaca:** latar putih-hangat 72–80% + `backdrop-filter: blur(18–24px)` + border putih tipis + bayangan lembut. Fallback tanpa blur (latar lebih pekat) bila browser tidak mendukung.
- **Kontras:** teks mocha-700 di atas krem 6,3:1; mocha-900 di atas sand 7,2:1; krem di atas mocha 5,9:1. `mocha-500` hanya untuk teks ≥24px.
- **Status:** pil putih-hangat dengan titik warna + teks (Ready = zaitun, PO = karamel, Dibooking = mocha-900, Diproses = mocha-700, Sold = #9A8B76). Status tidak pernah dibedakan oleh warna saja.

### 8.3 Tipografi

- **Cormorant Garamond** (500/600, plus miring) untuk judul besar: hero, "Katalog", nama ular, judul Cara beli, nomor langkah.
- **Jost** (400/500/600) untuk menu, isi, harga, tombol, label.
- Dimuat lewat `next/font/google` (tanpa request font tambahan di browser).
- Ukuran acuan desktop: hero 88–92px, judul bagian 60–68px, nama ular di kartu 26px, isi 15–18px. HP: hero 52px, judul bagian 40–44px, nama ular 20px.
- Teks kecil di atas judul: Jost 11–12px, huruf kapital, jarak huruf 3px.

### 8.4 Aturan umum

- Satu aksi utama per layar. Di detail ular, Order paling menonjol; Booking dan WA sekunder.
- Mobile-first; tabel admin berubah jadi kartu di HP. Admin memakai palet yang sama tapi tanpa gradasi hero dan tanpa ganti tema.
- Tombol berbentuk kapsul; sudut kartu 18–28px, blok besar 32–44px.
- Jarak kelipatan 8px, maksimal dua ukuran huruf per kartu.
- Foto ular besar dan lega, transisi halus, loading memakai skeleton. Video diputar senyap dan tidak dimuat otomatis di HP.
- Layar kosong punya ajakan ("Belum ada ular. Tambah ular pertama").
- Harga selalu format Rupiah (`Rp1.250.000`), tanggal format Indonesia, zona waktu WIB.
- Hindari ornamen yang terasa template: baris ikon keunggulan berbingkai, garis bawah di tombol sekunder, dan footer blok gelap sudah ditolak di review desain.

## 9. Fase pengembangan

Lama pengerjaan perkiraan kasar, tergantung jam kerja harian. Tiap fase punya **"selesai kalau"** supaya jelas kapan boleh lanjut.

**Fase 0, fondasi (±0,5 hari).** Proyek Next.js + Supabase, skema + migrasi + seed (provinsi, settings default, contoh 3 ular), RLS, bucket storage, token warna + font (§8.2–8.3), CSS variable kedua tema, layout dasar (header desktop/HP, navigasi bawah HP, footer tipis).
→ *Selesai kalau:* `npm run dev` jalan, migrasi bisa diulang dari nol, halaman kosong sudah memakai tema.

**Fase 1, katalog (±1–1,5 hari).** Admin minimal: login, daftar ular (termasuk tampil/sembunyi), form ular + upload foto/video. Web: Beranda **tema Konsep 3** (konten statis dari seed), Katalog, Detail (tanpa tombol transaksi), fungsi `hitungStatusUlar` untuk Ready/PO, field urutan unggulan.
→ *Selesai kalau:* admin bisa menambah ular dengan foto dari HP dan ular itu langsung tampil benar di katalog dan detail; ular yang disembunyikan tidak muncul.

**Fase 2, order dan ongkir (±1–1,5 hari).** Pengaturan minimal (rekening, WA, mode + tarif ongkir), cek ongkir di detail, halaman 7 Order (termasuk PO), 9 Lacak, transaksi minimal di admin (daftar menunggu konfirmasi, acc/tolak, kirim + resi), penguncian 24 jam via RPC, anti-iseng, kode lacak acak.
→ *Selesai kalau:* satu order bisa dibuat dari HP, bukti diupload, di-acc admin, ular jadi Sold; dua order bersamaan untuk ular yang sama, hanya satu yang berhasil.

**Fase 3, booking (±1–1,5 hari).** Halaman 8 Booking, 10 Tagihan, hitung DP dan biaya makan, kedaluwarsa 35 hari, DP hangus bila kedaluwarsa (tombol Refund hanya untuk PO gagal dan retur), link tagihan untuk booking dan PO yang bisa diambil ulang dari admin, daftar H-3 sederhana + tombol WA, FAQ versi statis berisi aturan booking.
→ *Selesai kalau:* booking dari DP sampai pelunasan lewat link tagihan berjalan; booking yang lewat batas otomatis tampil kedaluwarsa, ularnya kembali Ready, dan nominal refund benar.

**Fase 4, kalkulator, konten, tema (±1,5 hari).** Halaman 4 Kalkulator, 5 Merawat, 6 FAQ (dari tabel `content`), testimoni, polish animasi, tombol Analisis AI (route server + cache + penanganan kuota habis), **tema Konsep 4** + pilihan tema minimal di pengaturan.
→ *Selesai kalau:* kalkulator memberi hasil yang cocok dengan contoh pasangan di dataset, dan tombol AI mengisi draft deskripsi (atau pesan error ramah bila key kosong/kuota habis).

**Fase 5, admin lengkap (±3–4 hari).** Halaman 12–20: dashboard, transaksi dengan sub-halaman, detail lengkap, pengaturan lengkap, konten dan data gen, laporan penjualan, dan **dashboard keuangan** (pengeluaran, arus kas, laba rugi, titipan & piutang) dengan diagram dan ekspor. Kolom modal, ongkir aktual, dan rekening tujuan sudah disiapkan sejak Fase 0–2 supaya data lama ikut terhitung.
→ *Selesai kalau:* klien bisa menjalankan toko seminggu penuh dari panel admin tanpa bantuan Ferdy.

**Fase 6, uji dan rilis.** Uji alur utama di HP, review keamanan (§7), SEO ringan (meta + OG image per ular, sitemap), push ke GitHub, serah ke Ferdy untuk deploy.

**Syarat lanjut Fase 5:** web utama (Fase 1–4) di-acc Ferdy dan klien (lihat langsung, bukan hanya screenshot).

## 10. Di luar scope

Payment gateway, multi-admin, marketplace/multi-penjual, akun pembeli, penjualan offline di luar web, transfer refund otomatis (diurus admin via WA), notifikasi WA atau email otomatis (sementara tombol WA siap kirim), cek legal satwa (dilewati, project teman), deploy dan domain (diurus Ferdy).

## 11. Risiko

| Risiko | Penanganan |
| --- | --- |
| Data gen salah → peluang kawin menyesatkan | Sumber per gen, label "perkiraan", data bisa diedit admin |
| Ular ganda terjual | RPC dengan row lock (§5.2) |
| Orang iseng mengunci banyak ular | Batas transaksi menunggu per HP/IP, admin bisa batalkan tahanan |
| Upload video berat | Batas ukuran, kompresi, poster thumbnail, tanpa autoload |
| Data pembeli bocor lewat link lacak | Kode acak, data disamarkan, `orders` tidak terbaca anon |
| Kuota Gemini habis, key bocor | Cache per morph, pesan ramah saat kuota habis, key hanya di server |
| Cakupan melebar | Fase dikerjakan berurutan; tiap fase harus lolos "selesai kalau" dulu |

## 12. Keputusan yang sudah dikunci

- (2026-11-28) Ular ditahan 24 jam saat menunggu bayar.
- (2026-11-28) DP booking dihitung dari harga ular saja; ongkir dibayar saat pelunasan.
- (2026-11-28) Booking maksimal 5 minggu (35 hari); biaya makan maksimal Rp75.000.
- (2026-11-28) PO bayar DP (default 50%, bisa diatur), sisa saat ular ready.
- (2026-11-28) Ongkir: provinsi di-seed, admin atur tarif dan mode tampilan.
- (2026-11-28) Nama web mengikuti logo; tagline diisi nanti.
- (2026-11-29) Tarif ongkir awal diisi admin; seed hanya provinsi + penanda pulau.
- (2026-11-29) WA toko **+62 822-4183-4495** (`6282241834495` untuk wa.me), bisa diubah admin. Rekening diisi admin.
- (2026-11-29) Repo di GitHub; deploy dan domain diurus Ferdy.
- (2026-11-29) Data gen dari `aset/data/ball-python-genes.json`; tambahan dicari agent dengan sumber tercatat (Fase 4).
- (2026-11-29) API key Gemini dimasukkan Ferdy sendiri; agent menyiapkan `.env.example`.
- (2026-11-29) Masa booking dan biaya makan dihitung sejak DP di-acc; biaya makan dibekukan saat link tagihan dibuat.
- (2026-11-30) **DP booking hangus** bila kedaluwarsa atau dibatalkan (menggantikan keputusan 2026-11-29 "dipotong biaya makan"); refund hanya untuk PO gagal dan retur/klaim garansi.
- (2026-11-29) Wilayah booking/PO dipilih di awal; ongkir final dihitung saat link tagihan dibuat (berat dan tarif saat itu).
- (2026-11-29) Link tagihan booking/PO selalu bisa diambil ulang dari detail transaksi admin.
- (2026-11-29) Email pembeli **opsional**.
- (2026-11-29) Semua pembelian lewat web; tidak ada status terjual offline.
- (2026-11-29) Tarif ongkir sudah termasuk packing.
- (2026-11-29) Analisis AI mengikuti batas kuota Gemini, tanpa batas tambahan.
- (2026-11-29) Ular Sold tetap tampil (urutan akhir); admin bisa menyembunyikan per ular, atau menghapus ular yang belum punya transaksi.
- (2026-11-29) Usia ular disimpan sebagai `usia` (diisi admin), bukan tanggal menetas.
- (2026-11-29) Bagian Keamanan (§7), anti-iseng, dan kalkulator gen per lokus disetujui.
- (2026-11-29) Bukti ditolak → pembeli dapat batas baru 24 jam untuk upload ulang; ular tetap dikunci untuknya.
- (2026-11-29) PO gagal dari sisi toko → DP dikembalikan utuh.
- (2026-11-29) Pembeli tidak bisa membatalkan sendiri; pembatalan lewat WA dan dilakukan admin.
- (2026-11-29) Video ular diupload ke web, maks 20 MB per video dan 2 video per ular.
- (2026-11-29) Rekening toko bisa lebih dari satu; pembeli memilih rekening tujuan saat upload bukti.
- (2026-11-29) Tidak memakai kode unik di nominal transfer.
- (2026-11-29) Laporan memakai omzet kotor dan omzet bersih (§5.9); ditambah dashboard keuangan lengkap (halaman 20).
- (2026-11-30) Desain acuan: **Konsep 3** (default) dan **Konsep 4**, bisa diganti admin di Pengaturan › Tampilan. Konsep lain di kanvas disimpan sebagai arsip.
- (2026-11-30) Font: Cormorant Garamond (judul) + Jost (isi). Palet mocha & beige (§8.2).
- (2026-11-30) Klaim garansi diurus via WA; admin mencatat progres Dikemas → Dikirim → Selesai, dan Retur bila ada klaim. Retur = uang kembali, transaksi tidak menghasilkan untung.

## 13. Pertanyaan terbuka

Tidak ada yang menghalangi pengerjaan. Yang masih perlu disiapkan Ferdy (bukan agent): taruh 4 file HTML desain di `aset/desain/`, nomor rekening dan tarif ongkir (diisi lewat admin), foto ular asli, dan API key Gemini.

## 14. Status pengerjaan (per 2026-12-07)

Kode ada di `main` lokal, **belum di-push** dan belum dirilis. "Sudah" berarti jadi dan diuji di mode mock (data tiruan), bukan di Supabase asli.

| Kelompok | Isi | Status |
|---|---|---|
| A, B1, C, D1, E | Revisi 1 halaman pembeli | Sudah |
| B2 | Input ular di admin | Sudah |
| D2 | Ongkir, ongkir tambahan, rekening, tampilan Transaksi dan Pengaturan | Sudah |
| I | Dashboard dan Pengaturan (hal. 12, 17) | Sudah |
| J | Detail transaksi lengkap (hal. 16) | Belum, cek dulu bagian yang sudah ikut di D2 |
| F | Foto makan booking | Belum |
| G | Email invoice (email pengirim sementara tanpa domain) | Belum |
| K | Konten dan data gen (hal. 18) | Belum |
| L | Pengeluaran | Belum |
| M | Laporan dan Keuangan (hal. 19, 20), setelah L | Belum |
| H, N | Uji, keamanan, SEO, rilis | Belum |

**Belum diuji:** Supabase asli (termasuk migrasi 0110 dan 0120), login Google, HP asli, tampilan setelah penggabungan 2026-12-07.

**Sisa kecil dari D2:** bukti ongkir tambahan yang menunggu acc belum muncul di tab "Menunggu konfirmasi" dan Dashboard; label riwayatnya masih "Link tagihan dibuat"; di kelompok M, ongkir tambahan yang di-acc harus dihitung sebagai ongkir ditagih.

**Sebelum rilis:** buang testimoni, foto, dan data contoh; perpanjang password admin; publish layar persetujuan Google; ganti email pengirim setelah domain dibeli.

---

## Changelog

**v0.20 (2026-12-10, QRIS)**
- Pengaturan > Pembayaran: owner mengunggah satu foto QRIS (+ atas nama opsional). Halaman bayar (DP/penuh, pelunasan, ongkir tambahan): pembeli bisa memilih QRIS, melihat gambarnya, dan mengunduhnya; bukti tetap diunggah dan di-Acc admin seperti transfer.

**v0.20 (2026-12-12, popup pasang): berlaku di toko dan admin; muncul otomatis paling sering seminggu sekali sampai tombol "Sudah dipasang" diketuk. Panduannya juga ada di menu ⋮ dan footer toko serta Pengaturan admin. Admin punya manifest sendiri (ikon membuka /admin).**

**v0.19 (2026-12-10, popup pasang di layar utama; menggantikan "sekali di Beranda setelah akun jadi")**
- Muncul sekali per perangkat saat pertama membuka web (tidak di halaman pesanan/bayar/masuk), dan sekali lagi setelah daftar akun, di halaman mana pun pembeli mendarat. Tidak muncul bila dibuka dari layar utama.

**v0.18 (2026-12-10, form ular: jenis pakan + harga coret)**
- Pakan: dropdown "Jenis" (Frozen / Live, boleh dua-duanya), opsional, tampil di bagian Makan halaman ular.
- `harga_coret` (opsional, harus > `harga`): tampil dicoret di kartu, unggulan, dan detail. Keranjang/form order, pesanan, nota, laporan, filter, dan urutan harga tetap memakai `harga`.

**v0.17 (2026-12-09, halaman admin Akun)**
- **Admin `/admin/akun` (menu "Akun", di "Lainnya" pada HP):** daftar akun pembeli yang sudah daftar: nama, email, nomor HP (bila ada), tanggal daftar + cara daftar (email/Google), terakhir masuk, jumlah pesanan. Ringkasan: total akun, daftar 7 hari terakhir, masuk 30 hari terakhir, sudah punya pesanan. Cari (nama, email, nomor) dan urut (terbaru, terlama, terakhir masuk, pesanan terbanyak). Klik akun = `/admin/akun/[id]` berisi kontak + daftar pesanan (link ke detail transaksi). Akun admin tidak ikut daftar. Password/hash tidak pernah dibaca. Hanya admin (`requireAdmin`); data Auth dibaca lewat service role di server. Tanpa migrasi baru. Mode mock memakai `.data/mock-akun.json` (kolom baru `masuk_terakhir`).

**v0.16 (2026-12-07, keputusan halaman admin; bila bentrok dengan bagian di atas atau entri lama, entri ini yang berlaku)**
- **Latar admin:** halaman admin ikut memakai aksen daun + ular, tipis dan hanya di tepi (menggantikan "admin tanpa latar" di v0.12 dan v0.14).
- **Tampilan admin:** gaya dashboard (hangat, kartu kaca), mode gelap/terang; login admin didesain ulang dan setelah masuk ke `/admin`.
- **Form ular:** isian morph, het/pos het, asal, garansi, dan tanggal ukur berat dihapus. Morph = nama, slug mengikuti nama. Isi lama kolom tersebut hilang saat ular disimpan ulang.
- **Daftar ular admin:** kartu seperti katalog dengan filter status.
- **Ongkir:** dua cara, per pulau (7: Sumatra, Jawa, Kalimantan, Sulawesi, Bali dan Nusa Tenggara, Maluku, Papua) **atau** 3 kelompok (Dalam Pulau Jawa, Luar Pulau Jawa, Papua). Menggantikan aturan ongkir di v0.12.
- **Ongkir tambahan:** setelah lunas, admin membuat link `/ongkir/[token]`; pembeli unggah bukti, admin acc/tolak. Total pesanan tidak berubah.
- **Transaksi:** daftar berupa kartu dengan tab Semua; Acc/Tolak hanya di halaman detail; detail menampilkan alamat lengkap untuk resi; nama pembeli tampil menggantikan kode.
- **Pengaturan:** berbentuk popup, ada profil toko (pemilik, email, alamat, tentang, foto). Nama tema tampilan jadi **Konsep 1** (dulu Konsep 3) dan **Konsep 2** (dulu Konsep 4).

**v0.15 (2026-12-05, tampilan katalog; bila bentrok dengan bagian di atas, entri ini yang berlaku)**
- `/katalog` menampilkan **semua** ular yang diizinkan tampil sekaligus, **tanpa** tombol "Muat lagi" atau muat bertahap.
- Ular **Sold ikut tampil** di katalog (urutan paling akhir, foto abu-abu).
- **Admin menentukan ular mana yang tampil di katalog**, apa pun statusnya (Ready, PO, Dibooking, Diproses, Sold), lewat saklar **Tampil / Disembunyikan** di `/admin/ular` dan form ular. Yang disembunyikan tidak muncul di katalog, Beranda, maupun halaman ularnya (404). Default: tampil.
- Beranda tetap 8 ular terbaru + "Lihat semua".

**v0.14 (2026-12-05, gambar hiasan ular; permintaan Ferdy setelah melihat kelompok A)**
- Hiasan ular lama (garis tebal melengkung) dicabut karena terlihat seperti lengkungan saja, bukan ular.
- Pengganti: **ular utuh** bergaya garis tipis: badan meruncing dari ekor, kepala lebih lebar dari leher dengan mata dan lidah bercabang, bercak punggung khas ball python. Tetap samar dan tidak ramai.
- Berlaku di **semua halaman pembeli** (termasuk Order, Booking, Lacak, Tagihan) lewat satu komponen `components/Hiasan.tsx`. Kepala ular **tidak boleh terpotong** tepi layar, di HP maupun desktop. Halaman admin tetap tanpa latar.

**v0.13 (2026-12-05, pakan ular; acuan ukuran `aset/revisi-1/ukuran-pakan.jpg`)**
- Keterangan makan ular diisi lewat **3 dropdown terpisah**: ASF, Rat, Mencit. Tiap dropdown boleh dipilih **maksimal 2 ukuran**. Satu ular boleh memakai 1, 2, atau 3 kategori; kategori yang kosong tidak ditampilkan.
- Pilihan **ASF** dan **Rat** (urut): Pinkies, Pinkbul, Sapih, Jumper, Small, Medium, Dewasa, Afkir.
- Pilihan **Mencit** (urut, tanpa Sapih): Pinkies, Pinkbul, Jumper, Small, Medium, Dewasa, Afkir.
- Halaman ular menampilkan hanya yang dipilih, per kategori, mis. "ASF: Jumper, Small · Mencit: Dewasa". Tidak ada yang dipilih → baris makan tidak tampil.
- Menggantikan isian teks bebas "status makan" di form ular (§4.3 hal. 14). Rentang gram tiap ukuran belum ditetapkan dan tidak ditampilkan.
- Data: kolom baru di `snakes` berisi daftar pilihan per kategori; server menolak lebih dari 2 per kategori dan ukuran di luar daftar.

**v0.12 (2026-12-05, Revisi 1 dari Ferdy; rincian kerja di `REVISI-1.md`; bila bentrok dengan bagian di atas, entri ini yang berlaku)**
- **Latar:** semua halaman pembeli punya aksen daun + ular yang tipis. Halaman admin tidak.
- **Katalog** kembali punya halaman sendiri `/katalog`: urut termurah/termahal dan rentang harga min–maks. Beranda tetap menampilkan ular (8 terbaru + "Lihat semua").
- **Harga** selalu ditulis penuh, termasuk ular unggulan di hero (aturan "Rp3,5 jt" dicabut).
- **Data ular:** usia diganti tanggal lahir (kalender); parent 1 betina + maks 2 jantan (nama, morph, foto opsional); keterangan makan 3 dropdown (rincian di v0.13); keterangan minus (tampil di kartu katalog dan di bawah deskripsi); estimasi PO berupa tanggal.
- **Detail ular:** jenis kelamin, tanggal lahir, berat, parent, makan, minus, keterangan garansi.
- **Analisis AI gagal:** tampil prompt berisi nama ular (salin) + kolom tempel penjelasan manual.
- **Garansi** mengikuti poster `aset/revisi-1/poster-garansi.jpg`; klaim "garansi hidup" dihapus. Garansi + SOP tampil di FAQ; SOP juga di Cara merawat dan di Lacak setelah bayar.
- **PO:** DP dipilih pembeli, kelipatan 10% (30–90%) seperti booking.
- **Ongkir:** tarif per pulau Indonesia (Jawa, Sumatera, Kalimantan, Sulawesi, Bali, Nusa Tenggara, Maluku, Papua; 8 pulau, Bali dan Nusa Tenggara dipisah 2026-12-09), nominal diisi manual admin. Mode per provinsi dan dalam/luar Jawa dibuang.
- **Tambah ongkir** setelah pembayaran berhasil: admin isi nominal + keterangan → link bayar + upload bukti untuk pembeli.
- **Rekening** tidak dibatasi jumlahnya.
- **Akun pembeli** (mencabut aturan "pembeli tanpa login"): popup daftar wajib muncul setelah bayar dan **tidak bisa dilewati**; email + password atau Google. Pesanan dan alamat tersimpan otomatis di akun.
- Setelah daftar: popup di Beranda cara menaruh web di layar utama, sesuai perangkat dan browser.
- **Makan booking:** tidak lagi otomatis per minggu. 1 foto makan dari owner = 1 minggu dihitung, maks 5; tanpa foto tidak ditagih. Foto + keterangan tampil di Lacak dan Beranda, hanya untuk akun pembeli pemilik booking.
- **Email:** invoice/nota terkirim otomatis, admin bisa kirim ulang.

**v0.11 (2026-12-01, catatan penggabungan halaman publik)**
- **DP booking hangus** (kedaluwarsa maupun batal): tidak ada refund booking, seluruh DP diakui pendapatan (§5.5, §5.9, hal. 8/16, FAQ). PO gagal tetap DP utuh; retur/klaim garansi tetap refund.
- **Alamat dipecah** di Order/PO/Booking: provinsi, kota/kabupaten, kelurahan/desa, kecamatan (terisi dari kelurahan), jalan/nomor/patokan, RT, RW, kode pos. Data wilayah statis di repo (`public/wilayah`, sumber github.com/cahyadsn/wilayah, Kepmendagri 2025). Disimpan tetap sebagai satu kolom `alamat`.
- **Testimoni screenshot WA** (dibuat nanti, kelompok F): diunggah dari admin, kolom baru `testimonials.jenis` (teks | screenshot | foto), kartu geser terpisah di Beranda, pengingat samarkan nomor/nama dan minta izin.
- Menu header: ditambah FAQ; nav bawah HP: ditambah Perawatan.

**v0.10 (2026-11-30)**
- Admin tunggal: **lupa password dan `/admin/reset-password` dibatalkan**; tab Pengaturan › Akun dihapus. Akun dibuat sekali lewat skrip seed dari env, bukan password literal di kode.
- Form Order/PO/Booking: tombol **"Pakai lokasi saya"** (§5.10) mengisi alamat, kota, kode pos, wilayah; koordinat tidak disimpan; route `/api/lokasi` + rate limit.

**v0.9 (2026-11-30, siap ke agent)**
- §8 Tampilan ditulis ulang: dua tema (Konsep 3 default, Konsep 4) yang dipilih admin, palet mocha & beige, font Cormorant Garamond + Jost, gradasi dan gaya kaca, aturan kontras, acuan gambar `aset/desain/`.
- §4 mengikuti desain: header desktop/HP, navigasi bawah HP, footer tipis, hero per tema, ular unggulan, filter HP (tab status + tombol filter), spesifikasi kartu ular, blok Cara beli.
- Progres pengiriman Dikemas → Dikirim → Selesai + **Retur / klaim garansi** (§5.4), dampaknya di Keuangan (§5.9).
- Skema: `snakes.unggulan_urutan`, `settings.tema_tampilan`, `orders.retur_alasan/retur_pada`, event `dikemas`/`retur`.
- Fase 4 ditambah tema Konsep 4; pertanyaan garansi dijawab.

**v0.8 (2026-11-29, draft, sudah direview Ferdy)**
- Status ular disatukan: tambah **Dibooking** dan **PO · Dipesan** yang sebelumnya tidak ada di tabel status; pisah **status dasar** (tersedia/po), **visibilitas** (tampil/sembunyi), dan **status tampil** (dihitung).
- Alur PO dilengkapi: PO memakai halaman Order + link tagihan; link tagihan bisa diambil ulang dari admin.
- Penguncian: hitung mundur berhenti saat bukti diupload, RPC dengan row lock, batas anti-iseng.
- Booking: masa dihitung sejak DP di-acc, biaya makan dibekukan saat link tagihan dibuat, DP hangus bila kedaluwarsa (v0.11).
- Ongkir booking/PO dihitung ulang saat tagihan; tarif sudah termasuk packing.
- Skema: tambah `order_events`, `testimonials`, kolom `tampil`, snapshot berat/tarif, alamat lengkap, resi, `refund_nominal`, `po_estimasi`, `status_dasar`; email opsional.
- Kalkulator gen dihitung per lokus dengan langkah yang jelas; `pairing_rules` hanya pengecualian.
- AI: batas harian di aplikasi dihapus, ikut kuota Gemini.
- Bagian baru: **Alur utama (§3)**, **Rincian fitur per halaman dan sub-halaman (§4.1–4.4)**, **Keamanan (§7)**, **"selesai kalau"** per fase.
- Sub-halaman baru: `/pesanan` (cari kode), `/admin/reset-password`, `/admin/ular/baru`, tab Transaksi/Pengaturan/Konten dirinci.
- Bukti ditolak → batas baru 24 jam (Opsi A, dikunci).
- **Halaman 20 Keuangan** (dashboard keuangan lengkap) + aturan §5.9 (omzet kotor/bersih, laba kotor/bersih, uang titipan, arus kas). Total jadi 20 halaman.
- Skema: `snakes.modal`, `orders.ongkir_aktual`, `payments.rekening_tujuan`, tabel `expenses` dan `expense_categories`, view `snakes_public`.
- PO gagal → DP kembali utuh; rekening lebih dari satu; tanpa kode unik transfer.
- Skema: `settings` dapat daftar rekening, medsos, pesan WA default; `orders.catatan_admin`; tabel `faqs` terpisah dari `content`.
- Target "50% minggu ini" dihapus; fase cukup urutan pengerjaan. Pengaturan minimal ditarik ke Fase 2 karena tarif ongkir dibutuhkan untuk order.

**v0.7 (2026-11-28)** — versi awal yang di-acc Ferdy, mulai Fase 0–1.
- (2026-12-10) Batas video dinaikkan ke 50 MB (Ferdy).
