# DESIGN.md — Presiden Ball Phyton (PBP)

**v1.0 (di-acc Ferdy 2026-11-30; bagian [turunan] di-acc disusun dari token)** · 2026-11-30 · tahap Desain · agent `w-web`
Acuan tunggal: `aset/desain/konsep3-desktop|hp.html` (default) dan `konsep4-desktop|hp.html`. Semua angka di bawah **diukur dari file itu** (bukan dikarang). Bila file diam, bagian ditandai **[turunan]**: disusun dari token yang sudah ada, tanpa gaya baru. Perilaku dan data tetap mengikuti `PRD.md`. Pratinjau visual: `aset/desain/preview-token.html`.

Hasil skill `ui-ux-pro-max` dan `design-system` dipakai hanya sebagai daftar periksa (fokus terlihat, `prefers-reduced-motion`, `cursor-pointer`, uji 375px). Rekomendasi gayanya **dibuang** karena bentrok dengan referensi Ferdy (lihat §7.4).

---

## 1. Token

### 1.1 Warna (PRD §8.2, dicocokkan dengan file)

| Token | Hex | Dipakai untuk (terukur di file) |
|---|---|---|
| `mocha-900` | `#553714` | teks utama, judul, link, tepi tombol outline, titik status Dibooking |
| `mocha-700` | `#755234` | teks sekunder, eyebrow, meta kartu, ikon, titik status Diproses, menu tidak aktif |
| `mocha-500` | `#8E6D4E` | kata miring judul hero K3, nomor langkah, ring fokus, hover link |
| `taupe` | `#B59A7C` | titik tengah gradasi kapsul |
| `sand` | `#E0D1BA` | garis tipis, border input/chip, ikon nav bawah tidak aktif |
| `linen` | `#EBDECE` | teks di atas mocha (hero K4, kapsul gelap) |
| `krem` | `#FBF3E4` | latar K3, teks di atas mocha, kapsul nav aktif |
| `putih-hangat` | `#FFFDF9` | kartu, input, chip tidak aktif |
| `emas` | `#F2CF98` | kata miring judul hero K4 |
| `zaitun` | `#5B6A36` | titik Ready |
| `karamel` | `#8A5422` | titik PO |
| `bata` | `#A3402E` | error, aksi hapus |

Warna tambahan yang **ada di file** tapi belum ada di PRD §8.2 (didaftarkan supaya tidak ada hex liar di kode):

| Token | Hex | Asal |
|---|---|---|
| `mocha-800` | `#7A5636` | ujung terang gradasi tombol |
| `mocha-text-2` | `#5E3F1F` | paragraf di blok Cara beli desktop |
| `mocha-text-3` | `#6A4A2E` | isi kartu langkah Cara beli |
| `sold` | `#9A8B76` | titik status Sold |
| `placeholder` | `#9A8068` | placeholder input |
| `emas-terang` | `#F6E2BC` / `#FBEBCA` | semburat terang hero K4 / Cara beli |
| `mocha-gelap` | `#3E260C` / `#684B2D` | semburat gelap hero K4 / Cara beli |

### 1.2 Kontras terukur (dihitung ulang, WCAG)

| Pasangan | Rasio | Catatan |
|---|---|---|
| mocha-900 di krem | 9,8:1 | PRD menulis "krem di atas mocha 5,9:1"; angka sebenarnya 9,8:1 |
| mocha-700 di krem / putih-hangat | 6,3 / 6,9:1 | aman untuk teks kecil |
| mocha-900 di sand | 7,2:1 | |
| linen di mocha-900 | 8,2:1 | |
| emas di mocha-900 | 7,3:1 | |
| mocha-500 di krem | 4,3:1 | **hanya teks ≥24px** (aturan PRD, benar) |
| placeholder di putih-hangat | 3,7:1 | di bawah 4,5. Tetap dipakai persis file karena setiap input punya label; kalau ragu, gelapkan ke `#8A7058` |
| krem/#E0D1BA di nav mocha 86% | 5,3:1 | aman |
| teks hero K4 (linen) di atas gradasi | 2,9:1 di titik `#9C7D58` | **aturan layout**: teks hero selalu di sisi kiri/atas yang masih gelap (0–45% gradasi). Jangan taruh teks di zona emas |

### 1.3 Gradasi dan kaca (persis dari file)

```
--g-tombol:        linear-gradient(135deg,#7A5636 0%,#553714 100%)
--g-kapsul-a:      linear-gradient(180deg,#8E6D4E 0%,#B59A7C 50%,#E0D1BA 100%)   /* kapsul 1 */
--g-kapsul-b:      linear-gradient(180deg,#EBDECE 0%,#C7AE98 50%,#755234 100%)   /* kapsul 2, teks krem/linen */
--g-kapsul-c:      linear-gradient(180deg,#8E6D4E 0%,#B59A7C 55%,#E0D1BA 100%)   /* kapsul 3 */
--g-foto-kosong:   linear-gradient(170deg,#F3E6CF 0%,#D9BC8C 100%)               /* placeholder kartu */
--g-foto-unggulan: linear-gradient(165deg,#F8ECD5 0%,#E3C79A 60%,#C9A26E 100%)   /* K4 */
--g-thumb-baru:    linear-gradient(150deg,#EFE2CC 0%,#C9A57A 100%)               /* K4 "Baru masuk" */
--g-hero-k4-desktop:
  radial-gradient(50% 80% at 100% 0%,#F6E2BC 0%,rgba(246,226,188,0) 70%),
  radial-gradient(45% 80% at 0% 100%,#3E260C 0%,rgba(62,38,12,0) 70%),
  linear-gradient(115deg,#553714 0%,#6E4B2B 34%,#9C7D58 62%,#D9BF93 100%)
--g-hero-k4-hp:
  radial-gradient(100% 40% at 100% 100%,#F6E2BC 0%,rgba(246,226,188,0) 70%),
  radial-gradient(100% 40% at 0% 0%,#3E260C 0%,rgba(62,38,12,0) 70%),
  linear-gradient(172deg,#553714 0%,#6E4B2B 38%,#9C7D58 66%,#D9BF93 100%)
--g-cara-beli-desktop:
  radial-gradient(55% 90% at 0% 0%,#FBEBCA 0%,rgba(251,235,202,0) 70%),
  radial-gradient(55% 90% at 100% 100%,#684B2D 0%,rgba(104,75,45,0) 75%),
  linear-gradient(125deg,#F3DFB8 0%,#C9AE84 42%,#AB9065 64%,#765939 100%)
--g-cara-beli-hp:
  radial-gradient(100% 40% at 0% 0%,#FBEBCA 0%,rgba(251,235,202,0) 70%),
  radial-gradient(100% 45% at 100% 100%,#684B2D 0%,rgba(104,75,45,0) 75%),
  linear-gradient(165deg,#F3DFB8 0%,#C9AE84 40%,#AB9065 64%,#765939 100%)
```

Variasi `--g-foto-kosong` di file (8 pasangan, hanya untuk mock) **tidak** dipakai di produksi; placeholder produksi satu saja (PRD §4.2).

**Kaca** (dua resep, hanya dua):
- *Kaca terang* (kartu hero K4, kartu langkah, header HP K4): `background:rgba(255,253,249,.72)`; `border:1px solid rgba(255,255,255,.85)`; `backdrop-filter:blur(20px) saturate(140%)`. Kartu langkah Cara beli desktop `.80` + `blur(18px)` tanpa saturate, HP `.82` tanpa blur.
- *Kaca gelap* (hanya nav bawah HP): `rgba(85,55,20,.86)`; `border:1px solid rgba(251,243,228,.20)`; `blur(20px) saturate(140%)`.
- Fallback tanpa `backdrop-filter`: kaca terang → `rgba(255,253,249,.94)`, kaca gelap → `rgba(85,55,20,.97)` (`@supports not (backdrop-filter:blur(1px))`).

**Hiasan satu-satunya:** dua lingkaran garis tipis di blok gradasi: desktop 520px (`right:-120 top:-140`, border `rgba(255,253,249,.45)`) dan 360px (`right:-40 top:-60`, `.35`); HP satu lingkaran 300px hero K4 (`right:-110 top:-80`) / 240px Cara beli (`right:-90 top:-90`), `.45`.

### 1.4 Radius dan bayangan

| Token | Nilai | Dipakai |
|---|---|---|
| `rounded-pil` | 999px | tombol, chip, input, pil status, kapsul unggulan, nav bawah |
| `rounded-kartu` | 22px desktop / 18px HP | foto kartu ular |
| `rounded-langkah` | 28px desktop / 22px HP | kartu langkah Cara beli |
| `rounded-kaca-hero` | 36px desktop (dalam 26px) / 30px HP (dalam 22px) | kartu unggulan K4 |
| `rounded-kaca-kecil` | 22px | kartu "Baru masuk"; thumb 14px |
| `rounded-blok` | 44px desktop / 32px HP | blok Cara beli dan hero K4; hero K4 HP: `0 0 36px 36px` |

Bayangan (selalu cokelat, tidak pernah hitam):
`--shadow-kapsul: 0 18px 40px rgba(85,55,20,.14)` · `--shadow-langkah: 0 18px 40px rgba(85,55,20,.16)` (HP `0 12px 28px rgba(85,55,20,.14)`) · `--shadow-kaca-k4: 0 24px 50px rgba(60,36,12,.22)` (HP `0 18px 40px rgba(60,36,12,.2)`) · `--shadow-baru: 0 14px 30px rgba(60,36,12,.18)` · `--shadow-nav: 0 16px 40px rgba(85,55,20,.25)`. Kartu ular biasa **tanpa bayangan** dan tanpa border.

### 1.5 Variabel tema (`data-tema` di `<html>`)

Hanya latar halaman, garis header, dan jenis hero yang berbeda. Komponen lain identik.

| Variabel | `konsep3` | `konsep4` |
|---|---|---|
| `--latar-dasar` | `#FBF3E4` | `#FFFFFF` |
| `--latar-desktop` | `linear-gradient(180deg,#FBF3E4 0%,#F6EDDF 45%,#FBF3E4 100%)` | `radial-gradient(35% 18% at 100% 34%,rgba(234,214,180,.45) 0%,rgba(234,214,180,0) 70%), radial-gradient(35% 18% at 0% 58%,rgba(235,222,206,.65) 0%,rgba(235,222,206,0) 70%), radial-gradient(45% 14% at 60% 100%,rgba(224,206,178,.5) 0%,rgba(224,206,178,0) 70%), #FFFFFF` |
| `--latar-hp` | `radial-gradient(80% 16% at 100% 1%,rgba(247,224,182,.95) 0%,rgba(247,224,182,0) 70%), radial-gradient(90% 14% at 0% 30%,rgba(224,206,178,.75) 0%,rgba(224,206,178,0) 70%), radial-gradient(90% 14% at 100% 58%,rgba(214,188,148,.45) 0%,rgba(214,188,148,0) 70%), linear-gradient(180deg,#FCF5E8 0%,#F6ECDC 55%,#F2E4CE 100%)` | `radial-gradient(90% 10% at 100% 40%,rgba(234,214,180,.5) 0%,rgba(234,214,180,0) 70%), radial-gradient(90% 10% at 0% 62%,rgba(235,222,206,.7) 0%,rgba(235,222,206,0) 70%), #FFFFFF` |
| `--header-garis` | `1px solid #E0D1BA` | `0 none` |
| `--hero` | `HeroKonsep3` | `HeroKonsep4` |
| Cara beli HP | kartu turun miring kecil **[turunan]** | kartu sejajar penuh (`margin-left:0`) |

Persentase radial di file dihitung terhadap tinggi halaman contoh (~1.900px HP). Di build, pasang di wrapper `min-height:100vh` dan **cek visual** semburat atas-kanan, kiri ±30%, kanan ±58% tetap terlihat; sesuaikan persentase bila halaman jauh lebih panjang/pendek.

### 1.6 CSS siap Tailwind v4 (`app/globals.css`)

```css
@import "tailwindcss";

@theme {
  /* warna */
  --color-mocha-900:#553714; --color-mocha-800:#7A5636; --color-mocha-700:#755234; --color-mocha-500:#8E6D4E;
  --color-taupe:#B59A7C; --color-sand:#E0D1BA; --color-linen:#EBDECE;
  --color-krem:#FBF3E4; --color-putih-hangat:#FFFDF9; --color-emas:#F2CF98;
  --color-zaitun:#5B6A36; --color-karamel:#8A5422; --color-bata:#A3402E; --color-sold:#9A8B76;
  --color-teks-langkah:#6A4A2E; --color-teks-langkah-2:#5E3F1F; --color-placeholder:#9A8068;

  /* font: dipasang lewat next/font -> variabel --font-cormorant & --font-jost */
  --font-display: var(--font-cormorant), "Cormorant Garamond", Georgia, serif;
  --font-sans: var(--font-jost), "Jost", system-ui, sans-serif;

  /* radius */
  --radius-pil:999px; --radius-kartu:22px; --radius-kartu-hp:18px;
  --radius-langkah:28px; --radius-langkah-hp:22px;
  --radius-kaca:36px; --radius-kaca-dalam:26px; --radius-kaca-kecil:22px;
  --radius-blok:44px; --radius-blok-hp:32px;

  /* bayangan */
  --shadow-kapsul:0 18px 40px rgba(85,55,20,.14);
  --shadow-langkah:0 18px 40px rgba(85,55,20,.16);
  --shadow-langkah-hp:0 12px 28px rgba(85,55,20,.14);
  --shadow-kaca:0 24px 50px rgba(60,36,12,.22);
  --shadow-kaca-hp:0 18px 40px rgba(60,36,12,.20);
  --shadow-baru:0 14px 30px rgba(60,36,12,.18);
  --shadow-nav:0 16px 40px rgba(85,55,20,.25);

  /* gerak (cheatsheet motion) */
  --ease-out:cubic-bezier(.23,1,.32,1);
  --ease-in-out:cubic-bezier(.77,0,.175,1);
  --ease-drawer:cubic-bezier(.32,.72,0,1);

  /* ukuran huruf (lihat 2) */
  --text-hero:92px;  --text-hero-k4:88px; --text-hero-hp:52px;
  --text-bagian:64px; --text-bagian-hp:44px;
  --text-cara:68px;   --text-cara-hp:38px;
  --text-nama-kartu:26px; --text-nama-kartu-hp:20px;
  --text-eyebrow:12px; --text-eyebrow-hp:11px;
}

:root {
  --g-tombol:linear-gradient(135deg,#7A5636 0%,#553714 100%);
  --g-kapsul-a:linear-gradient(180deg,#8E6D4E 0%,#B59A7C 50%,#E0D1BA 100%);
  --g-kapsul-b:linear-gradient(180deg,#EBDECE 0%,#C7AE98 50%,#755234 100%);
  --g-kapsul-c:linear-gradient(180deg,#8E6D4E 0%,#B59A7C 55%,#E0D1BA 100%);
  --g-foto-kosong:linear-gradient(170deg,#F3E6CF 0%,#D9BC8C 100%);
  --g-foto-unggulan:linear-gradient(165deg,#F8ECD5 0%,#E3C79A 60%,#C9A26E 100%);
  --g-thumb-baru:linear-gradient(150deg,#EFE2CC 0%,#C9A57A 100%);
  --g-hero-k4-desktop:radial-gradient(50% 80% at 100% 0%,#F6E2BC 0%,rgba(246,226,188,0) 70%),radial-gradient(45% 80% at 0% 100%,#3E260C 0%,rgba(62,38,12,0) 70%),linear-gradient(115deg,#553714 0%,#6E4B2B 34%,#9C7D58 62%,#D9BF93 100%);
  --g-hero-k4-hp:radial-gradient(100% 40% at 100% 100%,#F6E2BC 0%,rgba(246,226,188,0) 70%),radial-gradient(100% 40% at 0% 0%,#3E260C 0%,rgba(62,38,12,0) 70%),linear-gradient(172deg,#553714 0%,#6E4B2B 38%,#9C7D58 66%,#D9BF93 100%);
  --g-cara-beli-desktop:radial-gradient(55% 90% at 0% 0%,#FBEBCA 0%,rgba(251,235,202,0) 70%),radial-gradient(55% 90% at 100% 100%,#684B2D 0%,rgba(104,75,45,0) 75%),linear-gradient(125deg,#F3DFB8 0%,#C9AE84 42%,#AB9065 64%,#765939 100%);
  --g-cara-beli-hp:radial-gradient(100% 40% at 0% 0%,#FBEBCA 0%,rgba(251,235,202,0) 70%),radial-gradient(100% 45% at 100% 100%,#684B2D 0%,rgba(104,75,45,0) 75%),linear-gradient(165deg,#F3DFB8 0%,#C9AE84 40%,#AB9065 64%,#765939 100%);
  --kaca-terang-bg:rgba(255,253,249,.72);
  --kaca-terang-border:rgba(255,255,255,.85);
  --kaca-gelap-bg:rgba(85,55,20,.86);
}

/* tema: diset server-side di <html data-tema="konsep3|konsep4"> */
:root,[data-tema="konsep3"] {
  --latar-dasar:#FBF3E4;
  --latar-desktop:linear-gradient(180deg,#FBF3E4 0%,#F6EDDF 45%,#FBF3E4 100%);
  --latar-hp:radial-gradient(80% 16% at 100% 1%,rgba(247,224,182,.95) 0%,rgba(247,224,182,0) 70%),radial-gradient(90% 14% at 0% 30%,rgba(224,206,178,.75) 0%,rgba(224,206,178,0) 70%),radial-gradient(90% 14% at 100% 58%,rgba(214,188,148,.45) 0%,rgba(214,188,148,0) 70%),linear-gradient(180deg,#FCF5E8 0%,#F6ECDC 55%,#F2E4CE 100%);
  --header-garis:1px solid #E0D1BA;
}
[data-tema="konsep4"] {
  --latar-dasar:#FFFFFF;
  --latar-desktop:radial-gradient(35% 18% at 100% 34%,rgba(234,214,180,.45) 0%,rgba(234,214,180,0) 70%),radial-gradient(35% 18% at 0% 58%,rgba(235,222,206,.65) 0%,rgba(235,222,206,0) 70%),radial-gradient(45% 14% at 60% 100%,rgba(224,206,178,.5) 0%,rgba(224,206,178,0) 70%),#FFFFFF;
  --latar-hp:radial-gradient(90% 10% at 100% 40%,rgba(234,214,180,.5) 0%,rgba(234,214,180,0) 70%),radial-gradient(90% 10% at 0% 62%,rgba(235,222,206,.7) 0%,rgba(235,222,206,0) 70%),#FFFFFF;
  --header-garis:0 none;
}

body { background:var(--latar-dasar); color:var(--color-mocha-900); font-family:var(--font-sans); }
.latar-halaman { background:var(--latar-hp); min-height:100vh; }
@media (min-width:1024px){ .latar-halaman { background:var(--latar-desktop); } }

a:hover { color:var(--color-mocha-500); }
input::placeholder { color:var(--color-placeholder); }
:is(input,select,textarea,button,a):focus-visible { outline:2px solid var(--color-mocha-500); outline-offset:2px; }
.noscroll::-webkit-scrollbar { display:none; }

@supports not (backdrop-filter:blur(1px)) {
  :root { --kaca-terang-bg:rgba(255,253,249,.94); --kaca-gelap-bg:rgba(85,55,20,.97); }
}
@media (prefers-reduced-motion:reduce) { *,*::before,*::after { animation-duration:.01ms!important; transition-duration:.01ms!important; scroll-behavior:auto!important; } }
```

Breakpoint: **HP < 1024px, desktop ≥ 1024px** **[turunan]**. File desktop memakai `flex-wrap` tanpa breakpoint, file HP lebar tetap 390. Di 768–1023px pakai tata letak HP (header HP, nav bawah) dengan kolom katalog 3 dan lebar konten maks 720px, supaya tidak ada tampilan "setengah desktop". Kolom katalog: HP 2, 768+ 3, desktop `repeat(auto-fill,minmax(260px,1fr))`.

---

## 2. Tipografi

Dua keluarga saja, dimuat lewat `next/font/google` (subset `latin`, `display:swap`): **Cormorant Garamond** 500, 600, miring 500/600; **Jost** 400, 500, 600.

| Peran | Desktop | HP | Font · berat · line-height · tracking |
|---|---|---|---|
| Hero K3 | 92px | 52px | Cormorant 500 · 0,95 · −1,5px (HP −0,8px); kata miring `mocha-500` |
| Hero K4 | 88px | 52px | sama; teks `krem`, kata miring `emas` |
| Judul bagian ("Katalog") | 64px | 44px | Cormorant 500 · 0,95 · −0,5px (HP 0) |
| Judul Cara beli | 68px | 38px | Cormorant 500 · 0,95 (HP 0,98); miring = italic |
| Nama ular di kartu | 26px | 20px | Cormorant 600 · 1,05 (HP K4 1,1, satu baris + ellipsis) |
| Nama di kapsul unggulan | 24px | 17px | Cormorant 600 · 1 |
| Nama kartu unggulan K4 | 34px | 30px | Cormorant 600 · 1 |
| Nomor langkah | 56px | 36px | Cormorant italic 500 · 1, `mocha-500` |
| Eyebrow (teks kecil atas judul) | 12px | 11px | Jost 500 · kapital · tracking 3px · `mocha-700` (di atas gelap `linen`) |
| Paragraf hero | 18px · 1,7 | 16px · 1,65 (K4 15px) | Jost 400 |
| Isi Cara beli | 17px · 1,7 | – | Jost 400 |
| Judul langkah / isi langkah | 19px / 15px · 1,55 | 15px / 13px · 1,45 | Jost 500 / 400 |
| Menu, chip, tombol sekunder | 15px | 15px | Jost 400 (aktif 500) |
| Tombol utama | 16px | 16px (kartu K4: 15px) | Jost 500 |
| Harga kartu | 17px | 14px | Jost 600 · tracking .2px |
| Meta kartu | 14px | 12px | Jost 400 · `mocha-700` |
| Pil status | 13px | 11px | Jost 500 |
| Teks kosong foto | 12px · tracking 1px | sama | Jost |

Aturan: berat 500/600 saja untuk Cormorant, maksimal 600 untuk Jost; tidak ada ukuran di luar tabel; kata miring satu per judul; angka harga selalu Jost, bukan serif. Kartu ular memakai tiga ukuran (nama, meta, harga) sesuai file; PRD §8.4 menulis "maksimal dua ukuran huruf per kartu", file yang diikuti (lihat §8).

---

## 3. Komponen

Satuan px dari file. `D` = desktop, `H` = HP. **[turunan]** = tidak ada di file, disusun dari token.

### 3.1 Header desktop (`Header`)
Wadah `max-width:1280; margin:0 auto; padding:26px 40px; display:flex; gap:32px; align-items:center; flex-wrap`; K3 `border-bottom:var(--header-garis)`. Logo tinggi 34px (kiri, `flex:1 1 180`). Menu tengah `gap:32; 15px`: item `padding:6px 0`, warna `mocha-700`; **aktif** `font-weight:500; border-bottom:1px solid mocha-900; color mocha-900`. Kanan (`flex:1 1 180; justify-content:flex-end; gap:20`): "Lacak pesanan" (15px, link biasa) + tombol **Chat WA** (`padding:12px 22px`, pil, `--g-tombol`, teks krem 15/500, ikon 19px stroke 1,6, `gap:8`). Tidak melekat (tidak sticky), tidak kaca.

### 3.2 Header HP (`HeaderHP`)
`padding:16px 20px; display:flex; justify-content:space-between; border-bottom:var(--header-garis)`. Logo tinggi 28px (K4: 26px). Tombol cari bulat 44×44, `border:1px solid sand; background:putih-hangat; color mocha-900`, ikon 20px. Tanpa hamburger. **K4:** header ada di dalam blok hero: `padding:14px 16px 0`, isi pil kaca terang `padding:6px 6px 6px 18px`, dan tombol cari berisi `--g-tombol` tanpa border (ikon krem).

### 3.3 Navigasi bawah HP kapsul (`NavBawah`)
`position:fixed; left:50%; translateX(-50%); width:358px (maks lebar layar − 32); bottom:24px; height:76px; padding:8px; z-index:10; border-radius:999` + **kaca gelap** + `--shadow-nav`. Empat tautan: Beranda, Katalog, Lacak pesanan, Chat WA; masing-masing tinggi 58px, `flex:1`, ikon 23–24px (WA 19px) stroke 1,6. Tidak aktif: warna `sand`. **Aktif:** `flex:1.4; border-radius:999; background:krem; color:mocha-900` (ikon Katalog solid, sisanya garis). Wajib `aria-label` per tautan dan `aria-current="page"`. Konten halaman diberi `padding-bottom:132px`. Disembunyikan di Order/Booking/Tagihan, diganti bar tombol menempel (§3.12).

### 3.4 Footer tipis (`Footer`)
D: `max-width:1280; padding:40px 40px 44px; display:flex; justify-content:space-between; flex-wrap; gap:16px 28px; font-size:15px`. Kiri: logo tinggi 24 + "© 2026 Presiden Ball Phyton" (`mocha-700`). Kanan: tautan `gap:24`: Lacak pesanan, FAQ, Aturan booking, WA, Instagram (bila diisi). Tanpa latar, tanpa blok gelap. **H [turunan]:** susunan sama bertumpuk (logo + ©, lalu tautan wrap `gap:12px 20px`), 14px, `padding:32px 20px` + ruang di bawah untuk nav kapsul.

### 3.5 HeroKonsep3
**D:** `max-width:1280; padding:88px 40px 72px; display:flex; gap:72; align-items:center; flex-wrap`. Kiri `flex:1.1 1 460; gap:28`: eyebrow, H1 (92px, kata "pilihan" miring `mocha-500`), paragraf 18px `mocha-700` maks 440px, aksi `gap:14`: tombol utama "Lihat yang ready" (`padding:17px 32px`, `--g-tombol`, 16/500) + tautan "Cara booking →" (16px, ikon panah 16px, `padding:17px 8px`, tanpa garis bawah). Kanan `flex:1 1 440; gap:20`: **tiga kapsul** (`flex:1; height:470; border-radius:999; padding:28px 12px 32px; justify-content:space-between; --shadow-kapsul`), kapsul 1 dan 3 turun `margin-top:48`, kapsul 2 naik (0). Isi: ikon kamera 26px `rgba(85,55,20,.35)` di atas (diganti foto ular bila ada, `object-fit:cover` ke seluruh kapsul), nama (Cormorant 24/600) + harga (13px) di bawah. Kapsul 2 memakai teks krem + linen. Gradasi: a, b, c (§1.3).
**H:** `section padding:40px 20px 0; gap:20`: eyebrow 11px, H1 52px, p 16px `mocha-700`; bagian kapsul `padding:32px 20px 0`; kapsul `gap:12; height:260; padding:18px 8px 20px; margin-top:28` (kapsul tengah 0); nama 17px, harga 11px; tombol "Lihat yang ready" **lebar penuh** `margin-top:28; padding:16; 16/500`.
Foto ular asli di kapsul: tambahkan lapisan gradasi bawah `linear-gradient(180deg,transparent 55%,rgba(85,55,20,.55))` **[turunan]** supaya nama tetap terbaca; di kapsul 1/3 teks `krem`.

### 3.6 HeroKonsep4
**D:** `section padding:8px 24px 0`; blok `max-width:1360; border-radius:44; padding:72px 64px 72px 72px; gap:56; flex-wrap; overflow:hidden; background:--g-hero-k4-desktop` + dua lingkaran hiasan. Kiri `flex:1.05 1 440; gap:26`: eyebrow `linen`, H1 88px `krem` dengan kalimat kedua miring `emas`, p 18px `linen` maks 430, tombol: **utama** `background:krem; color:mocha-900; padding:17px 32px` dan **ghost** `rgba(255,253,249,.12)` + `border:1px solid rgba(255,253,249,.35)`, teks krem, `padding:17px 30px`, `gap:12`. Kanan `flex:1 1 440; padding:36px 0 0 36px`: **kartu kaca unggulan** (`radius:36; padding:12; --shadow-kaca`) berisi foto `aspect-ratio:5/4; radius:26`, lalu baris `padding:18px 12px 8px`: label "Unggulan minggu ini" (13px `mocha-700`), nama 34px, dan tombol harga (`padding:8px 8px 8px 20px; --g-tombol; 16/500`, lingkaran krem 40px berisi panah). Di pojok kiri-atas **kartu kecil "Baru masuk"** (`position:absolute; top:0; left:0; radius:22; padding:12px 18px 12px 12px; gap:12; --shadow-baru`): thumb 50×50 radius 14, label 12px, nama 15/500, harga 14/600.
**H:** pembungkus `radius:0 0 36px 36px; padding-bottom:22; background:--g-hero-k4-hp`, lingkaran 300px. Header kaca (§3.2). Teks `padding:36px 20px 0; gap:16` (H1 52px, p 15px `linen`). Kartu unggulan `padding:24px 16px 0` → kaca `radius:30; padding:10; --shadow-kaca-hp`, foto `aspect-ratio:4/3; radius:22`, lalu `padding:14px 8px 6px`: label 12px, nama 30px, harga 16/600 kanan; dua tombol `gap:8`: **Order** (`flex:1.4; padding:14; --g-tombol; 15/500`) dan **Booking** (`flex:1; border:1px solid sand; background:putih-hangat`).

Aturan admin: isi teks hero (eyebrow, judul 2 bagian, deskripsi) berasal dari `content`; struktur dan gaya tetap. Klaim "Captive bred · garansi hidup" hanya tampil bila admin mengisinya.

### 3.7 Kartu ular (`KartuUlar`, 4:5)
Tautan seluruh kartu, `display:flex; flex-direction:column; gap:14 (H:10)`, tanpa border/bayangan. Foto `aspect-ratio:4/5; border-radius:22 (H:18); position:relative; overflow:hidden; object-fit:cover`. Tanpa foto: `--g-foto-kosong` + ikon kamera 26px stroke 1,2 `rgba(85,55,20,.38)` + teks "Foto ular" 12px. Pil status di `top:12; left:12` (H: 8/8). Teks `padding:0 2px`: nama (26/600, H 20, satu baris, ellipsis), meta 14px `mocha-700` ("Jantan · 450 g · het Pied"; H: tanpa het, 12px), baris bawah `margin-top:8 (H:4)`: harga (17/600; H 14) dan di D "Detail →" (14px `mocha-700`, panah 16px). **Sold:** wadah `opacity:.55`, foto `filter:grayscale(1)`, pil Sold; tombol transaksi nonaktif. Grid D `repeat(auto-fill,minmax(260px,1fr)); gap:44px 24px`; H `repeat(2,minmax(0,1fr)); gap:28px 14px`. Foto hover D: lihat §5.

### 3.8 Pil status (`PilStatus`)
`display:inline-flex; align-items:center; gap:7; padding:6px 12px (H: 4px 9px); border-radius:999; background:rgba(255,253,249,.86); font:13px/500 (H 11); color:mocha-900`. Titik 7×7 bulat. Warna titik: Ready `zaitun`, PO `karamel`, Dibooking `mocha-900`, Diproses `mocha-700`, Sold `sold`. Teks pil: "Ready", "PO · Januari" (estimasi), "Dibooking · 12 hari" (sisa hari), "Diproses", "Sold", "PO · Dipesan". Status tidak pernah dibedakan oleh warna saja (titik + teks). Di tempat lain (halaman lacak, admin) pil yang sama, tapi latar `putih-hangat` solid + border `sand` **[turunan]**.

### 3.9 Filter katalog
**Desktop.** Judul: eyebrow "Koleksi" + H2 64px kiri, kolom cari kanan (`flex:0 1 360; height:50; pil; border:1px solid sand; background:putih-hangat; padding:0 20px 0 48; ikon 20px di kiri 18`). Baris filter `justify-content:space-between; padding-bottom:36px`: kiri chip status `gap:8` ("Semua 24", "Ready 16", …): `padding:10px 20px; 15px; pil; border:1px solid sand; background:putih-hangat`; **aktif** `font-weight:500; border:1px solid mocha-900; background:--g-tombol; color:krem; aria-pressed="true"`. Kanan dropdown (Jenis kelamin, Morph, Harga, Terbaru): `padding:10px 18px; gap:8`, ikon chevron 15px. Di bawah grid: "Menampilkan 8 dari 24 ular" (14px) + tombol outline **Muat lagi** (`padding:15px 40px; 16/500; border:1px solid mocha-900; transparan`), `margin-top:56`.
**HP.** `padding:48px 20px 132px` (K4 40px). Judul "Katalog" 44px + "24 ular" (14px) kanan. Baris cari: input `height:50` + tombol filter bulat 50×50 `--g-tombol`, badge jumlah filter aktif (`min-width:20; height:20; background:krem; border:1px solid mocha-900; 11/600`, `top:-2; right:-2`). Tab status: `nav` geser horizontal `gap:24; border-bottom:1px solid sand; margin:0 -20px; padding:0 20px`; tab `padding:10px 0 12px; 15px mocha-700 + jumlah 12px`; **aktif** `font-weight:500; mocha-900; border-bottom:2px solid mocha-900; margin-bottom:-1px`. Baris bawahnya "Menampilkan 6 dari 24" (14px) + tombol urutkan teks (14/500, chevron). **Panel filter dari bawah [turunan]:** lembar `border-radius:32px 32px 0 0; background:krem`, handle 40×4 `sand`, bagian Jenis kelamin / Morph / Rentang harga memakai chip yang sama dengan desktop, footer dua tombol: **Reset** (outline) dan **Terapkan** (utama, penuh); latar belakang `rgba(85,55,20,.32)`. File menautkan `HP-Filter.dc.html` yang tidak disertakan.

### 3.10 Blok "Cara beli" (`CaraBeli`)
**D:** `section padding:72px 24px 0`; blok `max-width:1360; border-radius:44; padding:80px 72px; gap:56; background:--g-cara-beli-desktop; overflow:hidden` + dua lingkaran. Kiri `flex:1 1 360; gap:22`: eyebrow "Cara beli", H2 68px ("Tiga langkah, *tanpa ribet*." miring, **tetap mocha-900**), p 17px `#5E3F1F` maks 380, aksi: tombol utama "Baca aturan booking" (`padding:16px 28px`) + tautan "Tanya via WA →". Kanan `flex:1.25 1 480; gap:16`: 3 kartu langkah kaca `.80` blur 18: `border-radius:28; padding:22px 28px; gap:22; --shadow-langkah`; nomor 56px italic; judul 19/500 + isi 15px `#6A4A2E`. Offset `margin-left:0 / 56 / 112` (turun miring).
**H (K4, dari file):** `margin-top:48; border-radius:32; padding:28px 18px 18px; background:--g-cara-beli-hp`, lingkaran 240px. Eyebrow 11px, H2 38px (kata miring `mocha-500`), kartu `margin-top:20; gap:10; radius:22; padding:14px 18px; gap:14; background:rgba(255,253,249,.82); --shadow-langkah-hp`, nomor 36px, judul 15/500, isi 13px; semua `margin-left:0`. Tombol penuh `background:krem; color:mocha-900; padding:15; margin-top:14`. **H (K3) [turunan]:** sama, `margin-left:0 / 14 / 28` (turun miring kecil, PRD §4.2).
Teks langkah (dari file): 01 "Pilih ular" · 02 "Transfer dan upload bukti" · 03 "Lacak sampai tiba".

### 3.11 Galeri detail ular **[turunan]**
Breadcrumb "Katalog › nama" (14px `mocha-700`). D: dua kolom 7/5: kiri galeri, kanan info menempel (`position:sticky; top:24`). Foto utama `aspect-ratio:4/5; border-radius:22` (H: lebar penuh `border-radius:18`, geser horizontal dengan scroll-snap); thumbnail baris `gap:8`, 64×80 `radius:12`, aktif `outline:2px solid mocha-900`. Video: poster + tombol putar bulat 56px kaca terang, **senyap, tanpa autoload**. Tap → layar penuh (`background:rgba(40,24,8,.92)`, zoom, tombol tutup bulat 44px). Info: pil status, nama (Cormorant 600, D 56px / H 40px), morph + het (16px `mocha-700`), harga (Jost 600, D 28px / H 24px), badge CB/WC · garansi hidup · status makan (chip kecil `border:1px solid sand; background:putih-hangat; 13px`), tabel spesifikasi (label `mocha-700`, nilai 500, garis `sand`), deskripsi 16px/1,7, cek ongkir (select wilayah pil + hasil), tombol: **Order** utama penuh, **Booking** outline, **Diskusi WA** tautan. "Ular lain" = 4 `KartuUlar`.

### 3.12 Bar tombol menempel HP **[turunan]**
`position:fixed; bottom:0; left:0; right:0; padding:12px 16px calc(12px + env(safe-area-inset-bottom)); background:rgba(255,253,249,.94); border-top:1px solid sand; backdrop-filter:blur(18px)`. Detail ular: kiri harga (Jost 600 16px + label status 12px), kanan tombol **Order** (utama, `padding:14px 28px`); tombol **Booking** dan **WA** sebagai ikon/tautan sekunder di baris atas pil. Satu aksi utama per layar. Order/Booking/Tagihan: satu tombol penuh ("Buat pesanan", "Kirim bukti", "Bayar") di bar yang sama; nav kapsul disembunyikan di halaman ini. Konten diberi `padding-bottom:112px`.

### 3.13 Form order / booking / tagihan **[turunan]**
Dua langkah, tab langkah berupa teks "1 Data · 2 Pembayaran" (nomor Cormorant italic `mocha-500`, garis `sand`, aktif `mocha-900`). Satu kolom di HP, D: form kiri (maks 560px) + ringkasan kanan sticky.
- **Field:** label 14px/500 `mocha-900` di atas; input `height:50; border-radius:999; border:1px solid sand; background:putih-hangat; padding:0 20px; 15px`; textarea alamat `border-radius:22; padding:14px 20px`; select = input + chevron 15px. Fokus: ring 2px `mocha-500` offset 2 (sama dengan file). Error: `border:1px solid bata` + teks 13px `bata` di bawah, **disertai ikon dan kalimat** (bukan warna saja).
- **Ringkasan ular:** kartu `border-radius:22; background:putih-hangat; border:1px solid sand; padding:12`; foto 72×90 `radius:14`.
- **Ringkasan biaya:** baris label kiri `mocha-700`, nominal kanan; total memakai Cormorant 600 28px; garis `sand`.
- **Pilih DP (booking):** chip 30–90% (gaya chip filter, aktif = gradasi tombol). **Simulasi biaya makan:** tabel minggu 1–5, kolom nominal rata kanan.
- **Rekening:** kartu per bank (`putih-hangat`, border `sand`, `radius:22`), tombol "Salin no. rekening" dan "Salin nominal" (outline pil kecil 40px). Setelah disalin teks berubah "Tersalin" 1,5 detik.
- **Hitung mundur 24 jam:** angka Jost 600 `tabular-nums` di kartu `linen`; tidak dianimasikan.
- **Upload bukti:** area `border:1.5px dashed taupe; border-radius:22; background:putih-hangat; padding:28`, pratinjau gambar `radius:14`, progres bar tinggi 6px `sand` + isi `mocha-900`. Setelah sukses: kartu konfirmasi dengan kode pesanan (`PBP-7K3QX9M2`, Jost 600 24px tracking 1px) + tombol salin link lacak.
- **Centang syarat:** kotak 22px `radius:8; border:1.5px solid mocha-700`, centang `mocha-900`.

### 3.14 Halaman lacak **[turunan]**
`/pesanan`: judul serif + satu input kode (pil) + tombol "Cari pesanan". `/pesanan/[kode]`: **status besar** = pil status ukuran besar (padding 10×18, 16px) + judul Cormorant 600 40px (H 32px) + penjelasan langkah berikutnya 16px; ringkasan ular (kartu §3.13); **timeline** vertikal: garis `sand` 2px, titik 12px `sand`, titik terbaru `mocha-900` dengan cincin `linen`; tiap entri: judul 15/500, waktu WIB 13px `mocha-700`, catatan/alasan tolak 14px; hitung mundur kartu `linen`; resi + tombol "Salin resi"; tombol "Chat WA" sekunder. Data pribadi disamarkan (`0822****4495`). Alasan bukti ditolak: kartu `border:1px solid bata` latar `#FBEDE9`, ikon + teks **[warna turunan dari `bata` 8%]**.

### 3.15 Panel admin (palet sama, tanpa gradasi hero)
Aturan: **tanpa** `--g-hero-*`, `--g-cara-beli-*`, kapsul gradasi, kaca, dan lingkaran hiasan; latar polos `krem` (`#FBF3E4`); tema tidak mengikuti `data-tema`. Tombol utama tetap `--g-tombol` (itu gradasi tombol, bukan hero). Font sama (Cormorant hanya untuk judul halaman 36px dan angka besar kartu).
- **Sidebar D:** lebar 248px, `background:putih-hangat; border-right:1px solid sand`; logo atas; item `height:44; border-radius:999; padding:0 16; 15px; gap:12`, ikon 20px; aktif `--g-tombol` + teks krem; badge jumlah menunggu konfirmasi `background:krem; border:1px solid mocha-900; 11/600`. Bawah: "Lihat toko", "Keluar".
- **Bar bawah HP:** sama dengan §3.3 tapi 4 item + "Lainnya" (lembar dari bawah), tetap kaca gelap.
- **Kartu angka:** `background:putih-hangat; border:1px solid sand; border-radius:22; padding:20`; label 13px `mocha-700`, angka Cormorant 600 40px; tanpa bayangan.
- **Tabel D:** header `13px/500 mocha-700`, baris `padding:14px 16px; border-bottom:1px solid sand`, hover `background:#FBF3E4`; di HP jadi kartu (`radius:18`, pola Kartu admin: foto kiri 64px, nama, status, nominal). Pil status sama §3.8.
- **Aksi acc/tolak:** **Acc** = tombol utama, **Tolak** = outline `border:1px solid bata; color:bata`. Hapus/batalkan selalu minta konfirmasi (dialog `radius:28; background:putih-hangat; max-width:440`).
- **Toast:** pil `background:mocha-900; color:krem; padding:12px 20px; 15px`, kanan-bawah D / atas HP; sukses & gagal dibedakan ikon + teks, gagal memakai garis kiri `bata`.
- **Form ular:** bagian bertumpuk dengan judul serif 24px, grid dua kolom D; uploader media = area dashed §3.13 + grid thumbnail 96px draggable, cover diberi pil "Cover".
- **Diagram (laporan/keuangan, Fase 5):** garis/batang `mocha-900`, sekunder `taupe`, `sand` untuk grid; tanpa gradasi isi, tanpa bayangan; label langsung (bukan legenda saja).

### 3.16 Ikon
Gaya garis (stroke 1,2–1,8, `round` cap/join, `currentColor`), set **Lucide**; ikon yang ada di file memakai path yang sama (kamera, panah kanan, chevron, cari, filter, rumah, paket, WhatsApp-bubble). Satu-satunya ikon solid: grid Katalog di nav aktif. Tanpa emoji di UI.

### 3.17 Skeleton, kosong, error
Skeleton: `background:linen` + sapuan `krem` (kartu foto 4:5, baris teks 14px). Layar kosong punya ajakan (PRD §8.4) dengan ikon kamera §3.7 + kalimat + satu tombol. 404 pakai gaya hero K3 mini (H1 + tombol ke Katalog).

---

## 4. Prinsip layout

1. **Kiri = kanan, atas = bawah.** Padding horizontal wadah simetris (D 40, H 20; blok besar 72/64); ruang atas dan bawah section seimbang (mis. section `88/72`, Cara beli `80/80`). Tidak ada elemen yang "menempel" ke satu sisi tanpa alasan; offset miring (kapsul, kartu langkah) adalah satu-satunya asimetri dan memang dari file.
2. **Skala jarak: kelipatan 8** untuk wadah, section, gap antarkomponen baru (8, 16, 24, 32, 40, 56, 72, 80, 88, 96, 104). **Mikro 4px** (gap ikon-teks, 4/6/12/14 seperti di file) hanya di dalam komponen. Nilai pixel di §3 adalah nilai file, **tidak dibulatkan**.
3. **Aman untuk HP 375px.** Uji di 375×667 (bukan hanya 390). Tidak ada scroll horizontal (kecuali tab status & thumbnail yang memang geser). Target sentuh ≥ 44×44px. Nav kapsul `width:min(358px,100% − 32px)`. Teks harga tidak boleh terpotong: pakai format penuh `Rp1.250.000`.
4. **Satu aksi utama per layar.** Detail: Order = tombol utama; Booking = outline; WA = tautan. Admin: satu tombol `--g-tombol` per kartu/lembar.
5. **Lebar:** konten `max-width:1280px` (hero/blok besar 1360px), HP 100% dengan gutter 20px (K4 hero kaca 16px).
6. **Foto lega.** Foto ular besar, 4:5, sudut membulat, tanpa bingkai/teks menimpa kecuali nama di kapsul.
7. **Hierarki teks:** eyebrow kecil kapital → judul serif besar → isi Jost. Tidak ada judul tanpa isi pendukung dan tidak ada tiga gaya judul di satu layar.
8. **Urutan z:** konten 0 · nav kapsul/bar tempel 10 · lembar/modal 30 · toast 40.
9. **Pembagi:** bagian dipisah oleh ruang kosong dan perubahan latar (blok gradasi), bukan garis tebal. Garis hanya `1px sand`.

---

## 5. Animasi (hasil `find-animation-opportunities` + cheatsheet `motion-easing-cheatsheet.md`)

Gate: frekuensi → tujuan → <300ms → membantu atau mengganggu. Easing masuk `--ease-out`, pindah `--ease-in-out`, drawer `--ease-drawer`. Hanya `transform` dan `opacity` (kecuali accordion). Masuk dari `scale(.95)` + `opacity:0`, tidak pernah `scale(0)`. `prefers-reduced-motion`: ganti semua jadi fade 1ms (sudah di CSS §1.6).

**Layak dianimasikan (7):**

| # | Momen | Frek. | Tujuan | Resep |
|---|---|---|---|---|
| 1 | Lembar filter HP naik dari bawah + latar | kadang | konsistensi ruang | `translateY(100%)→0`, 300ms `--ease-drawer`; latar `opacity` 200ms; tutup simetris |
| 2 | Layar penuh galeri / modal konfirmasi | kadang | konsistensi ruang | `scale(.95)+opacity 0 → 1`, 200ms `--ease-out`, `transform-origin` dari thumbnail |
| 3 | Toast admin | kadang | umpan balik | masuk/keluar dari tepi yang sama, `translateY(8px)+opacity`, 200ms |
| 4 | Accordion FAQ | kadang | indikasi state | `grid-template-rows:0fr→1fr` + `opacity`, 200ms `--ease-out` (satu-satunya animasi tinggi, tanpa layout shift) |
| 5 | Skeleton → konten | tiap muat | cegah perubahan kasar | fade konten 200ms; denyut skeleton `opacity .6↔1` 1,4s linear (dimatikan saat reduced motion) |
| 6 | Hero beranda saat pertama dimuat | jarang (sekali per kunjungan) | delight/pembuka | tiga kapsul / kartu K4 `translateY(12px)+opacity`, **stagger 60ms**, 450ms `--ease-out`; hanya di Beranda, tidak diulang saat navigasi balik |
| 7 | Sukses kirim bukti / pesanan dibuat | jarang | delight | lingkaran centang digambar 400ms `--ease-out`; kartu kode pesanan masuk `scale(.95)→1` 250ms |

**Hemat/opsional (Fase 4 polish):** tiga kartu Cara beli masuk saat terlihat, stagger 60ms, 400ms, sekali. Hover foto kartu D `scale(1.02)` 200ms `ease`, hanya `@media (hover:hover)`. Umpan balik tekan tombol `scale(.97)` 120ms. Chip aktif ganti warna 150ms `ease`. "Salin → Tersalin" ganti teks 150ms.

**Ditolak (jangan dianimasikan):** nav bawah dan menu (inti navigasi, sering), transisi antar halaman, pergantian tema, hitung mundur dan angka laporan (data yang dibaca), tabel/sidebar admin, dropdown admin selain fade 150ms, parallax, marquee/ticker, kartu mengambang/bobbing, glow, autoplay carousel testimoni, animasi saat scroll berulang.

---

## 6. Konten dan nada
Bahasa Indonesia, sopan-santai, "kamu/untukmu" (sesuai file). Tombol berupa kata kerja spesifik ("Lihat yang ready", "Buat pesanan", "Kirim bukti"). Harga `Rp1.250.000`, tanggal "30 Nov 2026, 14.05 WIB". Tanpa tanda seru beruntun, tanpa klaim yang tidak berlaku.

---

## 7. ANTI-SLOP

### 7.1 Aturan PRD §8.4 (sudah ditolak Ferdy di review desain)
| Dilarang | Kenapa | Gantinya |
|---|---|---|
| Baris ikon keunggulan berbingkai ("Garansi · Aman · Cepat") | ornamen template, tidak ada di acuan | Satu kalimat di eyebrow hero + blok Cara beli bernomor |
| Garis bawah di tombol sekunder | terasa gaya lama | Tombol outline pil (`border:1px mocha-900`) atau tautan + panah. Garis bawah **hanya** untuk menu aktif (1px) |
| Footer blok gelap | berat, tidak ada di acuan | Footer tipis satu baris (§3.4) |
| Ornamen yang terasa template | Ferdy menolak keras "AI slop" proyek lama | Hanya hiasan yang ada di file (§1.3) |
| Lebih dari dua ukuran huruf di kartu *baru* | tertib hierarki | Kartu ular tetap tiga ukuran seperti file |

### 7.2 Gaya yang dikarang sendiri (penyebab utama slop lama)
| Dilarang | Kenapa | Gantinya |
|---|---|---|
| Menambah gaya/komponen yang tidak ada di 4 file tanpa bertanya | referensi Ferdy satu-satunya | Tandai **[turunan]**, pakai token, minta acc di gate |
| Hex di luar §1.1, Tailwind `gray/slate/zinc/green/red/blue-*` | warna bawaan terasa generik | Hanya token mocha/beige |
| Gradasi ungu, biru, neon, atau gradasi lain di luar §1.3 | bukan palet PBP | Gradasi terdaftar saja |
| Gradasi pada teks (`background-clip:text`) | klise | Dua warna judul: miring `mocha-500`/`emas` |
| Kaca di mana-mana, header sticky blur, kartu kaca di admin | kaca hanya milik hero K4, langkah Cara beli, nav bawah | Kaca terbatas pada §1.3 |
| Bayangan hitam/abu, bayangan besar saat hover, `translate-y` naik saat hover | tidak natural untuk palet hangat | Bayangan cokelat §1.4; kartu ular tanpa bayangan |
| `rounded-md/lg/xl` bawaan, tombol persegi, campur pil dan persegi | bentuk acuan = pil dan 18–44px | Token radius §1.4 |
| Font lain (Inter, Poppins, Playfair, system-ui sebagai tampilan utama) atau berat 700+ | dua keluarga ditetapkan | Cormorant + Jost, berat sesuai §2 |
| Ring fokus biru bawaan browser/Tailwind | keluar palet | `outline:2px solid mocha-500` offset 2 |
| Ikon emoji, ikon campur gaya, ikon berwarna | tidak konsisten dengan stroke file | Lucide stroke 1,2–1,8, `currentColor` |
| Status hanya warna (titik tanpa teks) | aksesibilitas | Pil titik + teks |
| Skeleton abu netral | keluar palet | `linen` + sapuan `krem` |
| Blob/orbit/partikel melayang, glow, pulse berulang | dekorasi acak | Dua lingkaran garis tipis di blok gradasi saja |

### 7.3 Isi dan kebiasaan AI
| Dilarang | Kenapa | Gantinya |
|---|---|---|
| Angka/testimoni/ulasan karangan ("500+ pelanggan", bintang 5.0) | menipu pembeli, dilarang PRD (§4.2 klaim hanya bila berlaku) | Kosongkan bagian; isi dari tabel `testimonials` bila ada |
| Foto stok ular atau gambar dari internet | hak cipta + tidak jujur | Placeholder gradasi sampai foto asli diupload |
| Data ular palsu di produksi (seed hanya untuk dev) | dibuang saat foto asli masuk (`_state.md`) | Hapus seed demo sebelum rilis |
| Teks generik ("Temukan ular impian Anda!", "Seamless", "Elevate", "Klik di sini", "Submit") | terdengar AI | Kalimat dari file/PRD, kata kerja konkret |
| Semua teks rata tengah, judul semua kapital, lebih dari satu kata miring per judul | merusak ritme | Rata kiri, miring satu per judul, kapital hanya eyebrow |
| Popup newsletter, cookie banner besar, chat widget mengambang, banner sticky, carousel autoplay | mengganggu dan tidak ada di PRD | Nav kapsul dan tombol WA saja |
| Dark mode otomatis / toggle terang-gelap | tidak ada di file | Dua tema PBP saja, dipilih admin |
| Emoji di UI (PRD §4.3 "Semua beres 👍") | bentrok dengan aturan ikon | "Semua beres. Tidak ada yang perlu ditindak." |
| Menaruh teks di atas zona emas gradasi hero | kontras 2,9:1 | Teks di zona gelap kiri/atas (§1.2) |

### 7.4 Rekomendasi skill yang dibuang (bentrok dengan referensi Ferdy)
`ui-ux-pro-max` menyarankan: palet premium gelap + emas (#1C1917/#A16207), gaya **Liquid Glass**, font **Cormorant + Montserrat**, pola "Feature-Rich Showcase" (grid fitur 4–6 kartu). **Semuanya ditolak**: palet dan font sudah ditetapkan (mocha & beige, Cormorant Garamond + Jost), kaca dibatasi §1.3, tidak ada grid fitur. **Dipakai:** daftar periksa fokus terlihat, kontras 4,5:1, `cursor:pointer` pada elemen klik, reduced-motion, uji 375/768/1024/1440.

---

## 8. Catatan bentrok teks PRD vs file desain (file yang diikuti untuk tampilan)

| # | PRD | File desain | Keputusan |
|---|---|---|---|
| 1 | Logo `aset/logo-pbp.webp` (§1, §8) | Di repo hanya `aset/logo-pbp.png` (hitam di putih); HTML merujuk `../logo-pbp.webp` yang tidak ada | Build: buat `public/brand/logo-pbp.webp` + versi transparan dari PNG |
| 2 | §8.4 "harga selalu `Rp1.250.000`" | Kartu unggulan K4 HP menulis **"Rp3,5 jt"** | **Diputuskan Ferdy (2026-11-30): ikut file** → "Rp3,5 jt" hanya di kartu unggulan HP K4 (fungsi `formatRupiahRingkas`, kelipatan 100rb jadi "Rp3,5 jt", selain itu format penuh). Semua tempat lain tetap `Rp1.250.000` |
| 3 | §4.2 K4: kartu **"Ular unggulan"** | Label di file: **"Unggulan minggu ini"** | Pakai teks file |
| 4 | §8.4 "jarak kelipatan 8px" | File memakai 4/6/10/12/14/18/22/26/28 | Nilai file dipertahankan; kelipatan 8 untuk komponen baru (§4.2) |
| 5 | §8.4 "maks dua ukuran huruf per kartu" | Kartu ular punya nama 26, meta 14, harga 17 | Ikuti file (3 ukuran) |
| 6 | §8.2 "krem di atas mocha 5,9:1" | Dihitung 9,8:1 | Angka PRD terlalu rendah, tidak berdampak |
| 7 | §8.3 "judul bagian HP 40–44px" | Judul Cara beli HP 38px | Pakai 38px (file) |
| 8 | §4.2 judul Cara beli "serif dua warna" | Desktop: kata miring **tidak berwarna** (mocha-900); HP K4: miring `mocha-500` | Pakai file apa adanya |
| 9 | §4.2 K3 HP: Cara beli kartu turun miring kecil | `konsep3-hp.html` **tidak memuat** Cara beli, footer, FAQ | Turunan (§3.10), minta acc |
| 10 | §4.2 filter HP: panel dari bawah | Tautan `HP-Filter.dc.html` tidak disertakan | Turunan (§3.9), minta acc |
| 11 | §4.2 katalog ringkas 8 kartu D | File memuat 7 kartu contoh | Ikuti PRD (8), bukan konflik tampilan |
| 12 | §4.3 "Semua beres 👍" | Tidak ada emoji di file | Teks tanpa emoji (§7.3) |
| 13 | §8.1 K4 hero HP "header kaca di dalamnya" | Sesuai file (pil kaca) | Sesuai |

Belum ada konflik yang mengubah perilaku atau data PRD.

---

## 9. Daftar serah ke tahap Build
1. `globals.css` §1.6 + `next/font` (Cormorant Garamond, Jost) dipasang di Fase 0; tema dibaca server dari `settings.tema_tampilan`.
2. Komponen urutan Fase 0–1: `Header`, `HeaderHP`, `NavBawah`, `Footer`, `PilStatus`, `KartuUlar`, `HeroKonsep3`, filter katalog, `CaraBeli` (K3), lalu detail ular §3.11–3.12. `HeroKonsep4` di Fase 4.
3. Foto ular asli menyusul dari Ferdy; sampai itu pakai placeholder produksi `--g-foto-kosong` + ikon kamera.
4. Cek visual wajib sebelum Fase 1 ditutup: 375px & 1280px, kontras §1.2, fokus keyboard, `prefers-reduced-motion`, fallback tanpa `backdrop-filter`.
