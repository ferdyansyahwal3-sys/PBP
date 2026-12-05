-- Revisi 1 kelompok D1: DP PO dipilih pembeli (30–90%, sama dengan booking). Skema tidak berubah; po_dp_persen jadi pilihan awal.
-- Hanya mengubah jawaban FAQ yang masih berisi teks bawaan lama; teks yang sudah diubah admin tidak disentuh. Aman dijalankan ulang.

update faqs set jawaban = 'PO untuk ular yang belum tersedia dan punya estimasi tersedia. Kamu memilih besar DP PO, 30% sampai 90% dari harga (kelipatan 10%), dan ular dicatat PO · Dipesan setelah DP dikonfirmasi. PO tidak ada biaya makan dan tidak ada batas 5 minggu. Saat ular ready, admin mengirim link tagihan berisi sisa harga dan ongkir.'
where jawaban = 'PO untuk ular yang belum tersedia dan punya estimasi tersedia. Kamu membayar DP PO (bawaan 50% dari harga), dan ular dicatat PO · Dipesan setelah DP dikonfirmasi. PO tidak ada biaya makan dan tidak ada batas 5 minggu. Saat ular ready, admin mengirim link tagihan berisi sisa harga dan ongkir.';
