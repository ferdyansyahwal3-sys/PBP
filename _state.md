# Presiden Ball Phyton (PBP) — _state

**Tahap:** Desain **di-acc Ferdy 2026-11-30** → Build Fase 0+1 (Sonnet 5.5), sesi build dibuka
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
| Desain (DESIGN.md) | ~30-40 mnt · ~150rb token (tebakan) · kuota awal 5 jam 19% / mingguan 60% terpakai | konteks sesi ±200rb token saat gate; kuota akhir belum dicek |

## Foto demo (2026-11-30)
- Ferdy: foto ular ambil dari proyek lama (hanya foto, bukan kode). Sudah disalin ke `public/mock/foto/` (22 foto Wikimedia + `CREDITS.json`, lisensi CC BY-SA/CC0/CC BY). HANYA demo/seed; ganti dengan foto asli lewat upload admin, dan hapus folder ini + data palsu sebelum tayang. Kalau dipakai tayang wajib kredit.

## Data gen (2026-11-30)
- Ferdy kirim ulang `ball-python-genes (1).json` = identik dengan `aset/data/ball-python-genes.json` (78 gen). Dipakai Fase 4 (Kalkulator gen). 23 gen tipe pewarisan tidak diketahui (lihat `ringkasan_data_tidak_pasti`): kalkulator wajib menandai "data belum pasti", jangan dikarang.
