import type { KodeStatus, Snake, StatusUlar } from "./types";

/**
 * Ringkasan transaksi yang dibutuhkan untuk menentukan status tampil (PRD §5.1).
 * Fase 1 belum punya transaksi, jadi fungsi dipanggil dengan daftar kosong → hanya Ready/PO.
 * Fase 2–3 mengisi daftar ini dari tabel orders/payments.
 */
export interface TransaksiAktif {
  tipe: "order" | "booking" | "po";
  status:
    | "menunggu_pembayaran" | "menunggu_konfirmasi" | "dibayar" | "dikemas"
    | "dikirim" | "selesai" | "batal" | "kedaluwarsa" | "retur";
  /** pembayaran penuh / pelunasan sudah di-acc */
  lunas: boolean;
  /** DP booking/PO sudah di-acc */
  dp_acc: boolean;
  booking_batas?: string | null;
}

const HARI = 86_400_000;

/** Satu-satunya tempat status tampil dihitung. Urutan prioritas dari atas, mengikuti tabel PRD §5.1. */
export function hitungStatusUlar(
  ular: Pick<Snake, "status_dasar" | "po_estimasi">,
  transaksi: TransaksiAktif[] = [],
  sekarang: Date = new Date(),
): StatusUlar {
  const hidup = transaksi.filter((t) => t.status !== "batal" && t.status !== "kedaluwarsa");

  if (hidup.some((t) => t.lunas)) return { kode: "sold", label: "Sold" };

  const booking = hidup.find(
    (t) => t.tipe === "booking" && t.dp_acc && t.booking_batas && new Date(t.booking_batas) > sekarang,
  );
  if (booking) {
    const sisa = Math.max(1, Math.ceil((new Date(booking.booking_batas!).getTime() - sekarang.getTime()) / HARI));
    // sisa hari tidak ditampilkan di publik (permintaan Ferdy), tetap dihitung untuk admin
    return { kode: "dibooking", label: "Dibooking", sisaHari: sisa };
  }

  if (hidup.some((t) => t.tipe === "po" && t.dp_acc)) return { kode: "po_dipesan", label: "PO · Dipesan" };

  if (hidup.some((t) => t.status === "menunggu_pembayaran" || t.status === "menunggu_konfirmasi"))
    return { kode: "ditahan", label: "Diproses" };

  if (ular.status_dasar === "po")
    return { kode: "po", label: ular.po_estimasi ? `PO · ${ular.po_estimasi}` : "PO" };

  return { kode: "ready", label: "Ready" };
}

/** Ular terjual tidak menampilkan harga di halaman publik (permintaan Ferdy). */
export const hargaTampil = (u: { status: Pick<StatusUlar, "kode"> }) => u.status.kode !== "sold";

/** Kelompok untuk filter katalog. */
export type KelompokStatus = "ready" | "po" | "dibooking" | "sold";
export function kelompokStatus(kode: KodeStatus): KelompokStatus | "lain" {
  if (kode === "ready") return "ready";
  if (kode === "po" || kode === "po_dipesan") return "po";
  if (kode === "dibooking") return "dibooking";
  if (kode === "sold") return "sold";
  return "lain"; // ditahan ("Diproses"): hanya muncul di "Semua"
}

/** Sold selalu di akhir apa pun sort-nya (PRD §4.2). Mengembalikan pengurutan stabil. */
export function sortSoldTerakhir<T extends { status: StatusUlar }>(daftar: T[]): T[] {
  return [...daftar.filter((u) => u.status.kode !== "sold"), ...daftar.filter((u) => u.status.kode === "sold")];
}
