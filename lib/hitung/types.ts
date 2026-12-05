/** Tipe domain transaksi (PRD §6). Hanya tipe: aman diimpor dari berkas mana pun. */
export type TipeOrder = "order" | "booking" | "po";
export type StatusOrder =
  | "menunggu_pembayaran" | "menunggu_konfirmasi" | "dibayar" | "dikemas"
  | "dikirim" | "selesai" | "batal" | "kedaluwarsa" | "retur";
export type JenisPayment = "penuh" | "dp" | "pelunasan";
export type StatusPayment = "menunggu" | "acc" | "ditolak";
export type JenisEvent =
  | "dibuat" | "bukti_masuk" | "acc" | "ditolak" | "dikemas" | "dikirim"
  | "selesai" | "batal" | "kedaluwarsa" | "retur" | "refund" | "tagihan";

export interface Region { kode: string; provinsi: string; pulau: "jawa" | "luar_jawa" }
export interface Tarif { jenis: "provinsi" | "kelompok"; kunci: string; tarif_per_kg: number }
export interface Rekening { bank: string; no: string; atas_nama: string }

export interface PengaturanTransaksi {
  wa: string;
  pesan_wa_default: string;
  instagram: string | null;
  tiktok: string | null;
  rekening_list: Rekening[];
  ongkir_mode: "provinsi" | "kelompok";
  dp_opsi: number[];
  po_dp_persen: number;
  biaya_makan_mingguan: number;
  booking_maks_hari: number;
  tahan_jam: number;
}

export interface Order {
  id: string;
  kode: string;
  snake_id: string;
  tipe: TipeOrder;
  status: StatusOrder;
  nama: string; hp: string; email: string | null;
  alamat: string; kota: string; kode_pos: string;
  wilayah_mode: "provinsi" | "kelompok" | null;
  wilayah_kunci: string | null;
  harga: number;
  berat_gram_snapshot: number | null;
  tarif_snapshot: number | null;
  ongkir: number | null;
  dp_persen: number | null;
  dp_nominal: number | null;
  biaya_makan: number | null;
  total: number;
  batas_bayar: string | null;
  booking_mulai: string | null;
  booking_batas: string | null;
  token_tagihan: string | null;
  token_tagihan_dibuat: string | null;
  kurir: string | null;
  no_resi: string | null;
  ongkir_aktual: number | null;
  refund_nominal: number | null;
  refund_pada: string | null;
  retur_alasan: string | null;
  retur_pada: string | null;
  catatan_admin: string | null;
  ip_hash: string | null;
  /** akun pembeli pemilik pesanan (Revisi 1 E) */
  akun_id?: string | null;
  kembali_ke_katalog: boolean;
  dibuat_pada: string;
}

export interface Payment {
  id: string;
  order_id: string;
  jenis: JenisPayment;
  nominal: number;
  bukti_path: string | null;
  status: StatusPayment;
  alasan_tolak: string | null;
  rekening_tujuan: string | null;
  dikonfirmasi_pada: string | null;
  dibuat_pada: string;
}

export interface EventOrder {
  id: string;
  order_id: string;
  jenis: JenisEvent;
  catatan: string | null;
  dibuat_pada: string;
}

export interface PatchEvent { jenis: JenisEvent; catatan?: string | null }
export interface HasilTransisi { order: Partial<Order>; events: PatchEvent[] }
