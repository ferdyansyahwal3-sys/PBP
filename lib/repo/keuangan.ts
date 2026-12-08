import "server-only";
import { entriKas, entriLaba, tanggalLunas, tanggalWIB, type Entri, type Kas, type MasukanOmzet } from "../hitung/keuangan";
import { mingguDariFoto } from "../hitung/biaya";
import { aksiAdmin, dpDiterima, statusOrder, sudahLunas } from "../hitung/status";
import type { Order, TipeOrder } from "../hitung/types";
import { repoPengaturan } from "./pengaturan";
import { penyimpan } from "./penyimpan";
import { repoPengeluaran } from "./pengeluaran";
import { refundDefault } from "./transaksi";
import type { UlarAdmin } from "../types";

/** Mengumpulkan data keuangan dari penyimpanan. Semua rumus ada di lib/hitung/keuangan.ts. */
export async function muatMasukan(): Promise<{ masukan: MasukanOmzet[]; ular: Map<string, UlarAdmin> }> {
  const { repo } = await import("./index");
  const [daftarUlar, orders, payments, tambahan] = await Promise.all([repo.listUlarAdmin(), penyimpan.semuaOrder(), penyimpan.semuaPayment(), penyimpan.semuaTambahan()]);
  const ular = new Map(daftarUlar.map((u) => [u.id, u]));
  const sekarang = new Date();
  const masukan = await Promise.all(orders.map(async (o): Promise<MasukanOmzet> => {
    const ps = payments.filter((p) => p.order_id === o.id);
    const order: Order = { ...o, status: statusOrder(o, ps, sekarang) };
    // riwayat hanya dibaca bila tanggalnya memang dipakai
    const events = order.status === "batal" || o.ongkir_aktual ? await penyimpan.eventsOf(o.id) : [];
    const kapan = (j: string) => events.find((e) => e.jenis === j)?.dibuat_pada ?? null;
    return {
      order, payments: ps, tambahan: tambahan.filter((t) => t.order_id === o.id),
      batalPada: kapan("batal"), kirimPada: kapan("dikirim"), modal: ular.get(o.snake_id)?.modal ?? null,
    };
  }));
  return { masukan, ular };
}

export interface BarisTitipan {
  id: string; kode: string; tipe: TipeOrder; ular: string; nama: string; tgl: string; // tanggal transaksi dibuat (WIB)
  dp: number; sisaHarga: number; ongkir: number; biayaMakan: number; sisa: number; batas: string | null;
}
export interface BarisRefund { tgl: string; id: string; kode: string; ular: string; nama: string; nominal: number; alasan: string }
export interface BarisTerjual { id: string; kode: string; tgl: string; tipe: TipeOrder; snakeId: string; ular: string; morph: string; provinsi: string; nama: string; harga: number; total: number; modal: number | null }

export async function dataKeuangan() {
  const [{ masukan, ular }, pengeluaran, kategori, set] = await Promise.all([muatMasukan(), repoPengeluaran.semua(), repoPengeluaran.kategori(), repoPengaturan.get()]);
  const namaUlar = (id: string) => ular.get(id)?.nama ?? "Ular dihapus";
  const namaKategori = new Map(kategori.map((k) => [k.id, k.nama]));
  const kode = new Map(masukan.map((m) => [m.order.id, m.order.kode]));

  const entri: Entri[] = masukan.flatMap(entriLaba);
  const kas: (Kas & { kode: string | null })[] = [
    ...masukan.flatMap(entriKas),
    ...pengeluaran.map((p): Kas => ({ tgl: p.tanggal, jenis: "pengeluaran", nilai: -p.nominal, orderId: null, rekening: null, keterangan: namaKategori.get(p.kategori_id ?? "") ?? "Tanpa kategori" })),
  ].map((k) => ({ ...k, kode: k.orderId ? kode.get(k.orderId) ?? null : null }))
    .sort((a, b) => b.tgl.localeCompare(a.tgl));

  // Posisi saat ini: booking/PO dengan DP diterima, belum lunas, masih berjalan.
  const aktif = masukan.filter(({ order: o, payments }) => o.tipe !== "order" && dpDiterima(payments) && !sudahLunas(payments) && !["batal", "kedaluwarsa", "retur"].includes(o.status));
  const titipan: BarisTitipan[] = (await Promise.all(aktif.map(async ({ order: o, payments }) => {
    const dp = payments.filter((p) => p.status === "acc" && p.jenis === "dp").reduce((a, p) => a + p.nominal, 0);
    const biayaMakan = o.tipe !== "booking" ? 0
      : o.token_tagihan_dibuat ? o.biaya_makan ?? 0
      : mingguDariFoto((await penyimpan.fotoMakanOf(o.id)).length) * set.biaya_makan_mingguan;
    const sisaHarga = Math.max(0, o.harga - dp), ongkir = o.ongkir ?? 0;
    return { tgl: tanggalWIB(o.dibuat_pada), id: o.id, kode: o.kode, tipe: o.tipe, ular: namaUlar(o.snake_id), nama: o.nama, dp, sisaHarga, ongkir, biayaMakan, sisa: sisaHarga + ongkir + biayaMakan, batas: o.tipe === "booking" ? o.booking_batas : null };
  }))).sort((a, b) => (a.batas ?? "9999").localeCompare(b.batas ?? "9999"));

  const refund: BarisRefund[] = masukan
    .filter(({ order: o, payments }) => aksiAdmin(o, payments).refund)
    .map(({ order: o, payments }) => ({
      tgl: tanggalWIB(o.dibuat_pada), id: o.id, kode: o.kode, ular: namaUlar(o.snake_id), nama: o.nama, nominal: refundDefault(o, payments),
      alasan: o.status === "retur" ? "Retur / klaim garansi" : o.tipe === "po" ? "PO batal" : "Transaksi batal",
    }));

  /** Transaksi lunas (retur dan batal tidak dihitung terjual), terbaru dulu. */
  const regions = await repoPengaturan.regions();
  const provinsi = new Set(regions.map((r) => r.provinsi));
  const terjual: BarisTerjual[] = masukan.flatMap((m) => {
    const tgl = tanggalLunas(m), o = m.order;
    if (!tgl || o.status === "retur") return [];
    return [{
      id: o.id, kode: o.kode, tgl, tipe: o.tipe, snakeId: o.snake_id, ular: namaUlar(o.snake_id), morph: ular.get(o.snake_id)?.morph ?? "Tidak diketahui",
      provinsi: provinsi.has(o.wilayah_kunci ?? "") ? o.wilayah_kunci! : "Tidak diketahui",
      nama: o.nama, harga: o.harga, total: o.total + (m.tambahan ?? []).filter((t) => t.status === "acc").reduce((a, t) => a + t.nominal, 0), modal: m.modal ?? null,
    }];
  }).sort((a, b) => b.tgl.localeCompare(a.tgl));

  /** Ular terjual (termasuk yang diretur) dalam rentang yang modalnya belum diisi. */
  const tanpaModal = (dari: string, sampai: string) => [...new Map(masukan.flatMap((m) => {
    const tgl = tanggalLunas(m);
    const u = ular.get(m.order.snake_id);
    return tgl && tgl >= dari && tgl <= sampai && u && u.modal == null ? [[u.id, { id: u.id, nama: u.nama }] as const] : [];
  })).values()];

  /** Booking yang DP-nya di-acc: tanggal mulai dan tanggal selesai (lunas / hangus). */
  const booking = masukan.flatMap((m) => {
    const o = m.order;
    const dp = m.payments.find((p) => p.jenis === "dp" && p.status === "acc" && p.dikonfirmasi_pada);
    if (o.tipe !== "booking" || !dp) return [];
    const lunas = m.payments.find((p) => p.jenis === "pelunasan" && p.status === "acc")?.dikonfirmasi_pada ?? null;
    const tutup = lunas ?? (o.status === "batal" ? m.batalPada : o.status === "kedaluwarsa" ? o.booking_batas : null);
    return [{ mulai: tanggalWIB(dp.dikonfirmasi_pada!), selesai: tutup ? tanggalWIB(tutup) : null, lunas: !!lunas }];
  });

  return { entri, kas, pengeluaran, kategori, namaKategori, titipan, refund, terjual, tanpaModal, booking, ular, rekening: set.rekening_list };
}
export type DataKeuangan = Awaited<ReturnType<typeof dataKeuangan>>;
