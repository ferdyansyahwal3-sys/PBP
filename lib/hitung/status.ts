import type { TransaksiAktif } from "../status";
import type { Order, Payment, StatusOrder } from "./types";

const ms = (d: Date | string) => (typeof d === "string" ? new Date(d) : d).getTime();
const PROGRES: StatusOrder[] = ["dikemas", "dikirim", "selesai"];

export function sudahLunas(payments: Payment[]): boolean {
  return payments.some((p) => p.status === "acc" && (p.jenis === "penuh" || p.jenis === "pelunasan"));
}
export function dpDiterima(payments: Payment[]): boolean {
  return payments.some((p) => p.status === "acc" && p.jenis === "dp");
}
export function totalDibayar(payments: Payment[]): number {
  return payments.filter((p) => p.status === "acc").reduce((a, p) => a + p.nominal, 0);
}

/**
 * SATU-SATUNYA tempat status transaksi dihitung (PRD §6 "satu sumber kebenaran").
 * `order.status` di tabel hanya salinan; status progres (dikemas/dikirim/selesai), batal, retur diatur admin.
 */
export function statusOrder(o: Order, payments: Payment[], sekarang: Date | string = new Date()): StatusOrder {
  if (o.status === "batal" || o.status === "retur" || o.status === "kedaluwarsa") return o.status;
  if (PROGRES.includes(o.status)) return o.status;
  if (sudahLunas(payments)) return "dibayar";
  if (payments.some((p) => p.status === "menunggu")) return "menunggu_konfirmasi";
  if (dpDiterima(payments)) {
    if (o.tipe === "booking" && o.booking_batas && ms(o.booking_batas) <= ms(sekarang)) return "kedaluwarsa";
    return "dibayar";
  }
  if (o.batas_bayar && ms(o.batas_bayar) <= ms(sekarang)) return "kedaluwarsa";
  return "menunggu_pembayaran";
}

/** Bentuk yang dimakan `hitungStatusUlar` (lib/status.ts). null = tidak mengunci ular. */
export function ringkasAktif(o: Order, payments: Payment[], sekarang: Date | string = new Date()): TransaksiAktif | null {
  const status = statusOrder(o, payments, sekarang);
  if (status === "batal" || status === "kedaluwarsa" || o.kembali_ke_katalog) return null;
  return { tipe: o.tipe, status, lunas: sudahLunas(payments), dp_acc: dpDiterima(payments), booking_batas: o.booking_batas };
}

/** Kapan hitung mundur batas bayar berlaku: hanya saat menunggu pembayaran (berhenti begitu bukti masuk). */
export function batasBayarAktif(o: Order, status: StatusOrder): string | null {
  return status === "menunggu_pembayaran" ? o.batas_bayar : null;
}

/** Jenis pembayaran berikutnya yang dibutuhkan, atau null. */
export function jenisBayarBerikut(o: Order, payments: Payment[]): "penuh" | "dp" | "pelunasan" | null {
  if (sudahLunas(payments)) return null;
  if (o.tipe === "order") return "penuh";
  return dpDiterima(payments) ? "pelunasan" : "dp";
}

/** Token tagihan berlaku bila ada, order booking/PO dengan DP acc, belum lunas, belum kedaluwarsa/batal. */
export function tokenTagihanBerlaku(o: Order, payments: Payment[], sekarang: Date | string = new Date()): boolean {
  if (!o.token_tagihan || o.tipe === "order") return false;
  const st = statusOrder(o, payments, sekarang);
  if (st === "batal" || st === "kedaluwarsa" || st === "retur") return false;
  if (sudahLunas(payments)) return false;
  return dpDiterima(payments);
}

export interface AksiAdmin {
  acc: boolean; tolak: boolean; dikemas: boolean; kirim: boolean; selesai: boolean; retur: boolean;
  batal: boolean; buatTagihan: boolean; refund: boolean; kembaliKatalog: boolean;
}

export function aksiAdmin(o: Order, payments: Payment[], sekarang: Date | string = new Date()): AksiAdmin {
  const st = statusOrder(o, payments, sekarang);
  const lunas = sudahLunas(payments);
  const bayar = totalDibayar(payments);
  const menunggu = payments.some((p) => p.status === "menunggu");
  const akhir = st === "batal" || st === "kedaluwarsa" || st === "retur" || st === "selesai";
  return {
    acc: menunggu, tolak: menunggu,
    dikemas: lunas && st === "dibayar",
    kirim: lunas && (st === "dibayar" || st === "dikemas"),
    selesai: st === "dikirim",
    retur: st === "dikirim" || st === "selesai",
    batal: !akhir && st !== "dikirim",
    buatTagihan: o.tipe !== "order" && dpDiterima(payments) && !lunas && st !== "kedaluwarsa" && st !== "batal",
    // DP booking hangus bila kedaluwarsa/batal: tidak ada refund. Retur (setelah lunas) dan PO/order batal tetap bisa direfund.
    refund: bayar > 0 && !o.refund_pada && !(o.tipe === "booking" && (st === "kedaluwarsa" || st === "batal")) && (st === "kedaluwarsa" || st === "batal" || st === "retur"),
    kembaliKatalog: st === "retur" && !o.kembali_ke_katalog,
  };
}
