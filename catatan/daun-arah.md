# Arah daun hiasan (branch `claude/daun-arah-5b6ea5`)

Aturan Ferdy: di semua ukuran layar, batang daun tumbuh DARI PINGGIR KE TENGAH.

- `Hiasan` prop `sisi`: `kiri` = normal, `kanan` = otomatis dibalik. Tidak ada lagi `-scale-x-100` / `lg:scale-x-100` manual pada daun.
- Dipasang di: Beranda (kanan di hero, kiri di bagian lg), Kalkulator gen, halaman ular, `LatarDaun` (Order, Booking, Pesanan, Tagihan). Perawatan sudah benar.
- Sebelumnya daun kanan di HP tidak dibalik (batang menuju pinggir) dan baru dibalik di `lg`; sekarang konsisten di 375/768/1280.
- Diuji Playwright di 375, 768, 1280: tanpa scroll horizontal, tanpa error console. Daun kanan menempel tepi kanan, kiri tepi kiri (posisi bounding box dicek).
