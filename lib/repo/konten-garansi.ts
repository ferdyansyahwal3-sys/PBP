/**
 * Satu-satunya sumber isi Peraturan Garansi dan SOP "Setelah ball python sampai" (Revisi 1, M2/M3/L3/T1).
 * Garansi disalin PERSIS dari `aset/revisi-1/poster-garansi.jpg`; SOP dari lampiran `REVISI-1.md`. Jangan diparafrase.
 * Data murni (tanpa server-only) supaya bisa dipakai halaman mana pun: FAQ, Cara merawat, halaman ular, Lacak.
 */

export type BagianGaransi = {
  nomor: string;
  judul: string;
  /** Masa berlaku yang ditonjolkan di poster (bagian 03–05). */
  masa?: string;
  poin: string[];
};

export const GARANSI_PENGANTAR = "Terima kasih telah mempercayakan pembelian Ball Python kepada Presiden Ball Python.";

export const GARANSI_BAGIAN: BagianGaransi[] = [
  {
    nomor: "01",
    judul: "Kondisi sebelum pengiriman",
    poin: [
      "Semua Ball Python dipastikan dalam kondisi sehat, aktif, dan sudah makan sebelum dikirim.",
      "Foto, video, berat, dan kondisi terakhir dikirim kepada pembeli sebagai bukti sebelum pengiriman.",
    ],
  },
  {
    nomor: "02",
    judul: "Garansi DOA (Dead on Arrival)",
    poin: [
      "Garansi berlaku apabila ular meninggal saat tiba di lokasi pembeli.",
      "Wajib menyertakan video unboxing FULL tanpa jeda dari sebelum paket dibuka hingga kondisi ular terlihat jelas.",
      "Klaim maksimal 3 JAM setelah barang diterima ATAU 1 x 24 JAM setelah barang sampai di ekspedisi (status delivered).",
      "Tanpa video unboxing, garansi dinyatakan gugur.",
    ],
  },
  {
    nomor: "03",
    judul: "Garansi kesehatan",
    masa: "3 x 24 jam",
    poin: [
      "Garansi kesehatan berlaku selama 3 x 24 jam setelah ular diterima.",
      "Garansi hanya berlaku untuk penyakit yang terbukti sudah ada sebelum pengiriman.",
      "Garansi tidak berlaku apabila penyakit muncul akibat kesalahan perawatan, suhu kandang, handling, atau lain sebagainya oleh pembeli.",
    ],
  },
  {
    nomor: "04",
    judul: "Garansi genetic (morph)",
    masa: "3 x 24 jam",
    poin: [
      "Garansi genetic (morph) berlaku selama 3 x 24 jam setelah ular diterima.",
      "Genetic dijamin sesuai dengan informasi yang diberikan pada saat transaksi.",
      "Untuk status het atau poss het mengikuti data indukan dan pencatatan breeder.",
      "Presiden Ball Python tidak bertanggung jawab atas hasil breeding yang dipengaruhi faktor genetika di luar prediksi.",
    ],
  },
  {
    nomor: "05",
    judul: "Garansi jenis kelamin",
    masa: "3 x 24 jam",
    poin: [
      "Garansi jenis kelamin berlaku selama 3 x 24 jam setelah ular diterima.",
      "Jenis kelamin dijamin sesuai keterangan yang diberikan.",
      "Klaim hanya dapat dilakukan apabila dibuktikan oleh breeder atau reptile keeper yang berpengalaman melalui video atau pemeriksaan langsung.",
      "Apabila terbukti terjadi kesalahan, pembeli berhak mendapatkan solusi sesuai kesepakatan (pengembalian dana, penukaran, atau kompensasi).",
    ],
  },
  {
    nomor: "06",
    judul: "Garansi gugur apabila",
    poin: [
      "Ular dipegang atau dipaksa makan dalam masa adaptasi.",
      "Suhu dan kelembapan kandang tidak sesuai.",
      "Terjadi kelalaian dalam perawatan.",
      "Ular dipindahkan kepada orang lain.",
      "Tidak tersedia video unboxing sebagai bukti klaim.",
    ],
  },
  {
    nomor: "07",
    judul: "Pengiriman",
    poin: [
      "Risiko keterlambatan atau kendala yang disebabkan oleh pihak ekspedisi berada di luar tanggung jawab Presiden Ball Python.",
      "Pengiriman akan dilakukan menggunakan metode yang telah disepakati bersama.",
    ],
  },
  {
    nomor: "08",
    judul: "Penyelesaian klaim",
    poin: [
      "Semua klaim akan diperiksa terlebih dahulu berdasarkan bukti yang diberikan.",
      "Apabila klaim disetujui, solusi dapat berupa penggantian ular, voucher pembelian, atau pengembalian dana sesuai hasil kesepakatan kedua belah pihak.",
    ],
  },
];

export const GARANSI_PENUTUP =
  "Dengan melakukan transaksi di Presiden Ball Python, pembeli dianggap telah membaca, memahami, dan menyetujui seluruh syarat dan ketentuan garansi di atas.";

/** Ringkasan untuk halaman ular (L3). Hanya mengulang poster; rincian tetap di FAQ. */
export const GARANSI_RINGKAS: { label: string; isi: string }[] = [
  { label: "DOA (mati saat tiba)", isi: "klaim maksimal 3 jam setelah diterima atau 1 x 24 jam setelah status delivered" },
  { label: "Kesehatan, genetik, jenis kelamin", isi: "3 x 24 jam setelah ular diterima" },
];
export const GARANSI_SYARAT_RINGKAS = "Wajib ada video unboxing penuh tanpa jeda.";
export const TAUTAN_GARANSI = "/faq#peraturan-garansi";

export const SOP_JUDUL = "Setelah ball python sampai";
export const SOP_LANGKAH: string[] = [
  "Segera buka paket dan video unboxing dari awal sampai ular keluar.",
  "Masukkan ular ke kandang yang sudah siap.",
  "Sediakan air bersih di kandang.",
  "Wajib melakukan karantina dan pisahkan dari ball python lainnya untuk mencegah risiko yang tidak diinginkan.",
  "Jangan handling selama 2 hari agar ular bisa beradaptasi.",
  "Jika ada kendala atau kondisi yang tidak normal, segera hubungi aku dan sertakan foto/video.",
];
export const SOP_PENUTUP = "Terima kasih sudah mempercayakan Ball Python kepada Presiden Ball Python 🐍";
