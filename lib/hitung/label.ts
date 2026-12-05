import type { StatusOrder, TipeOrder } from "./types";

export interface KonteksLabel { tipe: TipeOrder; lunas: boolean; dpDiterima: boolean }

/** Teks status untuk pembeli & admin. Satu tempat supaya konsisten. */
export function labelStatus(st: StatusOrder, k: KonteksLabel): string {
  switch (st) {
    case "menunggu_pembayaran": return "Menunggu pembayaran";
    case "menunggu_konfirmasi": return "Menunggu konfirmasi";
    case "dibayar":
      if (k.lunas || k.tipe === "order") return "Dibayar";
      return k.tipe === "booking" ? "Dibooking" : "PO · Dipesan";
    case "dikemas": return "Dikemas";
    case "dikirim": return "Dikirim";
    case "selesai": return "Selesai";
    case "batal": return "Dibatalkan";
    case "kedaluwarsa": return "Kedaluwarsa";
    case "retur": return "Retur";
  }
}

/** Penjelasan langkah berikutnya untuk pembeli (halaman lacak). */
export function penjelasanStatus(st: StatusOrder, k: KonteksLabel & { adaTagihan: boolean; adaPenolakan: boolean }): string {
  switch (st) {
    case "menunggu_pembayaran":
      return k.adaPenolakan
        ? "Bukti pembayaran sebelumnya ditolak. Kirim bukti yang baru sebelum batas waktu berakhir."
        : "Transfer sesuai nominal lalu kirim bukti pembayaran. Ular ini dikunci untukmu selama batas waktu.";
    case "menunggu_konfirmasi": return "Bukti sudah kami terima. Admin sedang mengecek, kamu akan dihubungi lewat WA bila perlu.";
    case "dibayar":
      if (k.lunas || k.tipe === "order") return "Pembayaran sudah dikonfirmasi. Pesanan akan segera dikemas.";
      return k.adaTagihan
        ? "Link tagihan pelunasan sudah dibuat. Bayar sisanya sebelum masa booking berakhir."
        : k.tipe === "booking"
          ? "DP sudah dikonfirmasi. Saat kamu siap melunasi, kabari admin lewat WA dan kamu akan menerima link tagihan."
          : "DP sudah dikonfirmasi. Saat ular siap, admin akan mengirim link tagihan pelunasan lewat WA.";
    case "dikemas": return "Pesanan sedang dikemas dan segera dikirim.";
    case "dikirim": return "Pesanan sudah dikirim. Cek resi di bawah.";
    case "selesai": return "Pesanan selesai. Terima kasih sudah belanja di Presiden Ball Phyton.";
    case "batal": return "Pesanan dibatalkan. Hubungi admin lewat WA bila ada pertanyaan.";
    case "kedaluwarsa":
      return k.tipe === "booking" && k.dpDiterima
        ? "Masa booking berakhir tanpa pelunasan, sehingga DP hangus sesuai aturan booking dan ular kembali tersedia."
        : "Batas waktu terlewat dan ular kembali tersedia. Hubungi admin lewat WA bila ada pertanyaan.";
    case "retur": return "Klaim garansi sedang diurus admin lewat WA.";
  }
}
