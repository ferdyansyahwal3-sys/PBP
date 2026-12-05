-- Revisi 1 kelompok A: klaim lama "garansi hidup" diganti sesuai poster Peraturan Garansi (aset/revisi-1/poster-garansi.jpg).
-- Hanya mengubah baris yang masih berisi teks bawaan lama; teks yang sudah diubah admin tidak disentuh. Aman dijalankan ulang.

update content set isi = jsonb_set(isi, '{eyebrow}', '"Captive bred · bergaransi"'::jsonb)
where kunci = 'beranda' and isi->>'eyebrow' = 'Captive bred · garansi hidup';

update faqs set jawaban = 'Segera hubungi kami lewat WhatsApp dan sertakan foto atau video. Garansi DOA diklaim maksimal 3 jam setelah barang diterima atau 1 x 24 jam setelah status delivered, wajib dengan video unboxing penuh tanpa jeda. Garansi kesehatan, genetik (morph), dan jenis kelamin berlaku 3 x 24 jam setelah ular diterima. Syarat lengkapnya ada di bagian Peraturan Garansi di halaman FAQ.'
where jawaban = 'Hubungi kami lewat WhatsApp untuk klaim garansi hidup. Admin mencatat klaimmu dan, bila disetujui, memproses retur serta refund.';
