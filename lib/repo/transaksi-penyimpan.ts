import "server-only";
import type { EventOrder, FotoMakan, JenisEvent, Order, OngkirTambahan, Payment } from "../hitung/types";

/** Pintu penyimpanan mentah transaksi. Logika bisnis ada di transaksi.ts; adapter hanya baca/tulis. */
export interface ParamBuat {
  snake_id: string; tipe: Order["tipe"]; nama: string; hp: string; email: string | null; alamat: string; kota: string;
  kode_pos: string; wilayah_mode: "pulau" | "provinsi" | "kelompok"; wilayah_kunci: string; harga: number; berat_gram: number;
  tarif: number; ongkir: number; dp_persen: number | null; dp_nominal: number | null; total: number;
  batas_bayar: string; kode: string; ip_hash: string | null; maks_menunggu: number;
  /** `harga` sudah dipotong; `diskon` = potongannya */
  diskon_id: string | null; diskon: number;
}
export type HasilBuat = { ok: true; id: string; kode: string } | { ok: false; galat: "tidak_ada" | "tidak_tersedia" | "batas_iseng" | "diskon" };

export interface Penyimpan {
  semuaOrder(): Promise<Order[]>;
  semuaPayment(): Promise<Payment[]>;
  orderById(id: string): Promise<Order | null>;
  orderByKode(kode: string): Promise<Order | null>;
  orderByToken(token: string): Promise<Order | null>;
  paymentsOf(orderId: string): Promise<Payment[]>;
  paymentById(id: string): Promise<Payment | null>;
  eventsOf(orderId: string): Promise<EventOrder[]>;
  buat(p: ParamBuat): Promise<HasilBuat>;
  patchOrder(id: string, patch: Partial<Order>): Promise<void>;
  /** Beserta pembayaran, riwayat, ongkir tambahan, dan foto makan (di database lewat cascade). */
  hapusOrder(id: string): Promise<void>;
  tambahPayment(p: Omit<Payment, "id" | "dibuat_pada" | "dikonfirmasi_pada" | "alasan_tolak"> & Partial<Payment>): Promise<Payment>;
  patchPayment(id: string, patch: Partial<Payment>): Promise<void>;
  tambahEvent(orderId: string, jenis: JenisEvent, catatan?: string | null): Promise<void>;
  // ongkir tambahan (Revisi 1 S3)
  semuaTambahan(): Promise<OngkirTambahan[]>;
  tambahanOf(orderId: string): Promise<OngkirTambahan[]>;
  tambahanById(id: string): Promise<OngkirTambahan | null>;
  tambahanByToken(token: string): Promise<OngkirTambahan | null>;
  buatTambahan(p: Pick<OngkirTambahan, "order_id" | "nominal" | "catatan" | "token">): Promise<OngkirTambahan>;
  patchTambahan(id: string, patch: Partial<OngkirTambahan>): Promise<void>;
  // foto makan booking (Revisi 1 S4), urut terlama dulu
  fotoMakanOf(orderId: string): Promise<FotoMakan[]>;
  fotoMakanById(id: string): Promise<FotoMakan | null>;
  tambahFotoMakan(p: Pick<FotoMakan, "order_id" | "path" | "keterangan">, maks: number): Promise<boolean>;
  hapusFotoMakan(id: string): Promise<void>;
}
