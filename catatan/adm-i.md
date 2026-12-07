
## Catatan gabung dengan B2+D2 (`claude/adm-b2-d2-b1e5a8`, kabar dari sesi mereka 2026-12-06)
- D2 memindah tab Pembayaran/Ongkir ke `TabRekening`/`TabOngkir`, menghapus prop `regions` dari `FormPengaturan`, dan memindah aksi ke `aksi-pembayaran.ts`. Bentrok yang diharapkan hanya di `FormPengaturan.tsx` dan `pengaturan/page.tsx`.
- Saat merge: ambil versi D2 untuk tab Pembayaran/Ongkir, pertahankan prop `tabLain` + tiga tab kelompok I. Tab kelompok I tidak memakai tipe `Region`/`Tarif`, jadi tidak terpengaruh perubahan 7 pulau.
- Setelah merge, jalankan ulang `tsc`, `next build`, dan `node --env-file=.env.local scripts/uji/admin-i.mjs`.

## Putaran 2: rombak Dashboard (gelap + oranye karamel)
- Tema gelap hangat (`.d-root`, gradasi near-black + glow oranye/karamel), sidebar gelap, kartu kaca. Token turunan baru: butuh acc Ferdy sebagai **[turunan]** (bukan dari DESIGN.md).
- Grafik omzet jadi batang (tooltip kapsul krem); tambah "Transaksi per bulan" (batang bertumpuk order/booking/PO) selebar Stok+Jalur, Kalender menyesuaikan tinggi gabungan.
- Data pembelian pakai NAMA pembeli, bukan kode (Perlu tindakan, Transaksi terbaru). Halaman `/admin/transaksi` belum diubah (area D2).
- HP: kartu omzet penuh di atas, 3 KPI ringkas sebaris, tombol sekunder banner hanya ikon.
- Terbuka: login redirect ke `/admin`, restyle gelap untuk halaman admin lain, Lainnya/sidebar ikon saja.

## Putaran 3 (acc Ferdy 2026-12-06)
- Mode gelap/terang lewat cookie `pbp_adm_mode` + atribut `data-adm-mode` di layout panel; berlaku juga di Ular, Transaksi, Pengaturan lewat pemetaan token warna di `.adm-isi` (dashboard.css). Halaman login admin tetap terang.
- Login admin kini diarahkan ke `/admin` (`app/admin/masuk/aksi.ts`, berkas kelompok H, perubahan satu baris).
- Daftar `/admin/transaksi` menampilkan nama pembeli, bukan kode (kode tetap bisa dicari). Halaman detail tidak disentuh (D2).
- Perbaikan kecil: knob toggle Tampil di DaftarUlar (`left-0`).
- Saat gabung dengan B2+D2: ikut cek `FormPengaturan.tsx`/`pengaturan/page.tsx` (prop `tabLain`) dan `transaksi/page.tsx` (baris nama).
