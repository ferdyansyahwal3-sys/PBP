import type { TipeOrder } from "./types";

/** Template WA siap kirim (PRD halaman 16). Teks murni; link dibuat dari `origin` yang diberikan pemanggil. */
export interface KonteksWA {
  nama: string; kode: string; ular: string; tipe: TipeOrder; total: number; sisa: number; dp: number | null;
  alasan?: string | null; kurir?: string | null; resi?: string | null; sisaHari?: number | null;
  linkTagihan?: string | null; refund?: number | null; returAlasan?: string | null; rp: (n: number) => string; origin: string;
  /** booking dibatalkan (bukan habis masa) */
  dibatalkan?: boolean;
}
export type JenisTemplate =
  | "diterima" | "ditolak" | "dibayar" | "dikemas" | "resi" | "pengingat_bayar" | "pengingat_h3" | "tagihan" | "refund" | "retur" | "hangus";

export const JUDUL_TEMPLATE: Record<JenisTemplate, string> = {
  diterima: "Pesanan diterima", ditolak: "Bukti ditolak", dibayar: "Pembayaran diterima", dikemas: "Sedang dikemas", resi: "Kirim resi",
  pengingat_bayar: "Pengingat bayar", pengingat_h3: "Pengingat H-3 booking", tagihan: "Link tagihan", refund: "Refund", retur: "Retur / klaim garansi", hangus: "Booking berakhir (DP hangus)",
};

export function templateWA(j: JenisTemplate, k: KonteksWA): string {
  const lacak = `${k.origin}/pesanan/${k.kode}`;
  const sapa = `Halo kak ${k.nama}, dari Presiden Ball Python.`;
  switch (j) {
    case "diterima": return `${sapa} Pesanan ${k.ular} (${k.kode}) sudah kami terima. Silakan selesaikan pembayaran dan kirim buktinya di ${lacak}`;
    case "ditolak": return `${sapa} Bukti pembayaran untuk ${k.ular} (${k.kode}) belum bisa kami terima${k.alasan ? `: ${k.alasan}` : ""}. Mohon kirim ulang buktinya di ${lacak}`;
    case "dibayar": return `${sapa} Pembayaran untuk ${k.ular} (${k.kode}) sudah kami konfirmasi. Terima kasih! Status bisa dicek di ${lacak}`;
    case "dikemas": return `${sapa} ${k.ular} (${k.kode}) sedang kami kemas dan segera dikirim.`;
    case "resi": return `${sapa} ${k.ular} (${k.kode}) sudah dikirim lewat ${k.kurir ?? "ekspedisi"}, resi ${k.resi ?? "-"}. Status: ${lacak}`;
    case "pengingat_bayar": return `${sapa} Pesanan ${k.ular} (${k.kode}) belum kami terima pembayarannya. Nominal ${k.rp(k.tipe === "order" ? k.total : (k.dp ?? k.total))}. Bila tidak dibayar sebelum batas waktu, ular akan dilepas kembali. Detail: ${lacak}`;
    case "pengingat_h3": return `${sapa} Masa booking ${k.ular} (${k.kode}) tinggal ${k.sisaHari ?? 3} hari. Kalau sudah siap melunasi, kabari kami ya. Setelah masa booking berakhir, DP hangus sesuai aturan booking.`;
    case "tagihan": return `${sapa} Berikut link pelunasan ${k.ular} (${k.kode}): ${k.origin}${k.linkTagihan ?? ""}${k.sisa ? ` Total pelunasan ${k.rp(k.sisa)}.` : ""}`;
    case "refund": return `${sapa} Untuk ${k.ular} (${k.kode}), kami akan mengembalikan ${k.rp(k.refund ?? 0)}. Mohon kirim nama bank, nomor rekening, dan nama pemilik rekening ya.`;
    case "retur": return `${sapa} Klaim ${k.ular} (${k.kode}) sudah kami catat${k.returAlasan ? ` (${k.returAlasan})` : ""}. ${k.refund ? `Refund ${k.rp(k.refund)} akan kami proses, mohon kirim data rekening.` : "Kami akan menghubungi untuk langkah berikutnya."}`;
    case "hangus": return `${sapa} ${k.dibatalkan ? `Booking ${k.ular} (${k.kode}) sudah dibatalkan` : `Masa booking ${k.ular} (${k.kode}) sudah berakhir tanpa pelunasan`}, sehingga DP hangus sesuai aturan booking dan ular kami buka kembali. Terima kasih.`;
  }
}
