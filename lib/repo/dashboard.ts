import "server-only";
import { bulanWIB, hitungOmzetBulan, type MasukanOmzet } from "../hitung/omzet";
import { penyimpan } from "./penyimpan";
import { repoTransaksi } from "./transaksi";
import type { BarisTransaksi } from "./transaksi-types";

/** Data Dashboard admin (PRD hal. 12, kelompok I). Hanya membaca; aturan hitung ada di lib/hitung. */
export interface BarisTahanan extends BarisTransaksi { batasBayar: string; dpNominal: number | null }
export interface TitikOmzet { kunci: string; label: string; kotor: number; bersih: number }
export interface DataDashboard {
  angka: { ularReady: number; ularTotal: number; bookingAktif: number; menungguKonfirmasi: number; omzetBersih: number; omzetBulanLalu: number; terjual: number };
  /** 6 bulan terakhir, terlama dulu; elemen terakhir = bulan ini */
  tren: TitikOmzet[];
  /** jumlah transaksi dibuat per bulan (6 bulan, terlama dulu) menurut jalur */
  transaksiBulanan: { label: string; order: number; booking: number; po: number }[];
  stok: { ready: number; po: number; dibooking: number; diproses: number; sold: number };
  jalur: { order: number; booking: number; po: number };
  terbaru: BarisTransaksi[];
  /** tanggal penting bulan ini dan berikutnya: batas booking dan estimasi PO */
  kalender: { tanggal: string; jenis: "booking" | "po"; teks: string }[];
  tindakan: {
    menunggu: BarisTransaksi[];
    tahanan: BarisTahanan[];
    h3: BarisTransaksi[];
    refund: BarisTransaksi[];
  };
}

export async function ambilDashboard(): Promise<DataDashboard> {
  const { repo } = await import("./index");
  const [ular, tab, p, orders, payments, po, pembelian, booking] = await Promise.all([
    repo.listUlarAdmin(), repoTransaksi.hitungTab(), repoTransaksi.perluTindakan(),
    penyimpan.semuaOrder(), penyimpan.semuaPayment(),
    repoTransaksi.daftar("po", { status: "semua" }), repoTransaksi.daftar("pembelian", { status: "semua" }), repoTransaksi.daftar("booking", { status: "semua" }),
  ]);

  const masukan: MasukanOmzet[] = [];
  for (const o of orders) {
    const ps = payments.filter((x) => x.order_id === o.id);
    let batalPada: string | null = null;
    if (o.tipe === "booking" && o.status === "batal") batalPada = (await penyimpan.eventsOf(o.id)).find((e) => e.jenis === "batal")?.dibuat_pada ?? null;
    masukan.push({ order: o, payments: ps, batalPada });
  }
  const sekarang = new Date();
  const NAMA = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const tren: TitikOmzet[] = [];
  for (let i = 5; i >= 0; i--) {
    const w = new Date(sekarang.getTime() + 7 * 3_600_000);
    const t = new Date(Date.UTC(w.getUTCFullYear(), w.getUTCMonth() - i, 1));
    const kunci = t.toISOString().slice(0, 7);
    tren.push({ kunci, label: NAMA[t.getUTCMonth()], ...hitungOmzetBulan(masukan, kunci) });
  }
  const omzet = tren[5], bulanLalu = tren[4];

  const peta = new Map(orders.map((o) => [o.id, o]));
  const tahanan: BarisTahanan[] = p.tahananHabis
    .map((b) => ({ ...b, batasBayar: peta.get(b.id)?.batas_bayar ?? "", dpNominal: peta.get(b.id)?.dp_nominal ?? null }))
    .sort((a, b) => a.batasBayar.localeCompare(b.batasBayar));
  // Refund belum ditandai: PO/order batal/kedaluwarsa dan retur. Booking tidak ikut (DP hangus, tanpa refund).
  const refund = [...po, ...pembelian, ...booking].filter((b) => b.refundBelum && b.tipe !== "booking");

  const kel = (k: string) => ular.filter((u) => u.status.kode === k).length;
  const semuaBaris = [...po, ...pembelian, ...booking].sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada));
  const hidup = semuaBaris.filter((b) => b.status !== "batal" && b.status !== "kedaluwarsa");
  const kalender: DataDashboard["kalender"] = [];
  for (const o of orders) {
    const b = semuaBaris.find((x) => x.id === o.id);
    if (o.tipe === "booking" && o.booking_batas && b && b.status !== "kedaluwarsa" && b.status !== "batal" && b.status !== "selesai" && b.status !== "dikirim" && b.status !== "dikemas")
      kalender.push({ tanggal: o.booking_batas.slice(0, 10), jenis: "booking", teks: `Batas booking ${b.nama}` });
  }
  for (const u of ular) if (u.status.kode === "po" && u.po_estimasi_tanggal) kalender.push({ tanggal: u.po_estimasi_tanggal, jenis: "po", teks: `Estimasi PO ${u.nama}` });
  return {
    angka: { ularReady: kel("ready"), ularTotal: ular.length, bookingAktif: tab.booking, menungguKonfirmasi: tab.menunggu, omzetBersih: omzet.bersih, omzetBulanLalu: bulanLalu.bersih, terjual: kel("sold") },
    tren,
    transaksiBulanan: tren.map((t) => { const di = orders.filter((o) => bulanWIB(o.dibuat_pada) === t.kunci); return { label: t.label, order: di.filter((o) => o.tipe === "order").length, booking: di.filter((o) => o.tipe === "booking").length, po: di.filter((o) => o.tipe === "po").length }; }),
    stok: { ready: kel("ready"), po: kel("po") + kel("po_dipesan"), dibooking: kel("dibooking"), diproses: kel("ditahan"), sold: kel("sold") },
    jalur: { order: hidup.filter((b) => b.tipe === "order").length, booking: hidup.filter((b) => b.tipe === "booking").length, po: hidup.filter((b) => b.tipe === "po").length },
    terbaru: semuaBaris.slice(0, 6),
    kalender,
    tindakan: {
      menunggu: [...p.menungguKonfirmasi].sort((a, b) => a.dibuat_pada.localeCompare(b.dibuat_pada)),
      tahanan,
      h3: [...p.h3].sort((a, b) => (a.sisaHari ?? 99) - (b.sisaHari ?? 99)),
      refund,
    },
  };
}
