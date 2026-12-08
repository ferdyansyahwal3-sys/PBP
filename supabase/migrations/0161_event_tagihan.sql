-- Perbaikan: kode mencatat riwayat jenis 'tagihan' (link tagihan pelunasan dan ongkir tambahan),
-- tapi enum jenis_event tidak memuatnya, sehingga server error setelah link tersimpan.
alter type jenis_event add value if not exists 'tagihan';
