import type { FotoMakan, Order, OngkirTambahan, Payment, EventOrder, StatusOrder, StatusTambahan, Rekening, TipeOrder, JenisPayment } from "../hitung/types";
import type { AksiAdmin } from "../hitung/status";

/** Foto makan untuk tampilan. Berkasnya diambil lewat /api/akun/foto-makan/[id] (pemilik) atau /api/admin/bukti (admin). */
export interface FotoMakanView { id: string; keterangan: string; dibuat_pada: string }

/** Tipe-tipe tampilan transaksi. Hanya tipe, aman diimpor dari komponen klien. */
export interface RingkasUlar { id: string; nama: string; slug: string; morph: string; foto: string | null; berat_gram: number; harga: number; po_estimasi?: string | null }

export interface Biaya {
  /** harga setelah potongan; harga asli = harga + diskon */
  diskon: number; kodeDiskon: string | null;
  harga: number; ongkir: number; dp: number | null; biayaMakan: number | null;
  total: number; dibayar: number; sisa: number;
}

export interface LacakView {
  kode: string; tipe: TipeOrder; status: StatusOrder; label: string; penjelasan: string;
  ular: RingkasUlar | null; biaya: Biaya;
  nama: string; hpSamar: string; kota: string; provinsi: string | null;
  events: { jenis: string; catatan: string | null; dibuat_pada: string }[];
  batasBayar: string | null; bookingBatas: string | null; sisaHari: number | null;
  /** jenis bukti yang boleh diupload dari halaman ini, null = tidak ada */
  bolehUpload: JenisPayment | null;
  nominalUpload: number | null;
  alasanTolak: string | null;
  tokenTagihan: string | null;
  kurir: string | null; noResi: string | null;
  /** hanya terisi untuk akun pemilik booking; `adaFotoMakan` untuk ajakan masuk */
  fotoMakan: FotoMakanView[]; adaFotoMakan: boolean;
  rekening: Rekening[]; wa: string;
  /** ongkir tambahan yang diminta admin (S3); `token` hanya ada bila masih perlu dibayar */
  ongkirTambahan: { nominal: number; catatan: string; status: StatusTambahan; token: string | null; alasanTolak: string | null }[];
}

export interface TambahanView {
  kode: string; nominal: number; catatan: string; status: StatusTambahan; alasanTolak: string | null;
  ular: RingkasUlar | null; rekening: Rekening[]; wa: string;
}
export type HasilTambahan = { ok: true; data: TambahanView } | { ok: false; wa: string };

export interface TagihanView {
  kode: string; ular: RingkasUlar | null; tipe: "booking" | "po";
  rincian: { harga: number; diskon: number; kodeDiskon: string | null; dp: number; sisaHarga: number; ongkir: number; biayaMakan: number; minggu: number; total: number };
  status: StatusOrder; menungguKonfirmasi: boolean; lunas: boolean;
  alasanTolak: string | null; bookingBatas: string | null; sisaHari: number | null;
  rekening: Rekening[]; wa: string;
}
export type HasilTagihan = { ok: true; data: TagihanView } | { ok: false; alasan: "tidak_ditemukan" | "tidak_berlaku" | "lunas"; kode?: string; wa: string };

export interface BarisTransaksi {
  id: string; kode: string; tipe: TipeOrder; status: StatusOrder; label: string;
  ular: RingkasUlar | null; nama: string; hp: string; nominal: number; dibayar: number;
  dibuat_pada: string; sisaHari: number | null; h3: boolean; kedaluwarsa: boolean; refundBelum: boolean;
  menungguBukti: boolean;
  /** bukti yang menunggu acc/tolak (pembayaran terbaru) */
  /** `tambahan`: bukti ongkir tambahan, `paymentId` berisi id ongkir tambahannya */
  bukti: { paymentId: string; jenis: string; nominal: number; path: string | null; rekening: string | null; tambahan?: boolean } | null;
}

export interface DetailAdmin {
  order: Order; status: StatusOrder; label: string; payments: Payment[]; events: EventOrder[];
  ular: RingkasUlar | null; aksi: AksiAdmin; biaya: Biaya;
  refundDefault: number; sisaHari: number | null; h3: boolean; linkTagihan: string | null;
  tambahan: OngkirTambahan[]; bolehTambahOngkir: boolean;
  /** null = riwayat boleh dihapus; selain itu alasan kenapa belum boleh */
  halanganHapus: string | null;
  /** ular terjual lewat transaksi ini, jadi disembunyikan dari katalog saat riwayatnya dihapus */
  hapusSembunyikanUlar: boolean;
  fotoMakan: FotoMakan[]; bolehFotoMakan: boolean;
  /** minggu makan yang sudah dibekukan di link tagihan; null = belum ada link */
  mingguDitagih: number | null;
  rincianTagihan: { harga: number; dp: number; sisaHarga: number; ongkir: number; biayaMakan: number; minggu: number; total: number; beratGram: number; tarif: number | null } | null;
}

export type TabTransaksi = "semua" | "pembelian" | "menunggu" | "po" | "booking";
export type Hasil<T = object> = ({ ok: true } & T) | { ok: false; error: string; field?: string };

export interface InputBuat {
  slug: string; tipe: TipeOrder; nama: string; hp: string; email?: string | null; alamat: string; kota: string;
  kode_pos: string; provinsi: string; dp_persen?: number | null; kode_diskon?: string | null; ipHash: string | null;
}
