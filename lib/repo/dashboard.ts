import "server-only";
import { bulanWIB, hitungOmzetBulan, type MasukanOmzet } from "../hitung/omzet";
import { penyimpan } from "./penyimpan";
import { repoTransaksi } from "./transaksi";
import type { BarisTransaksi } from "./transaksi-types";

/** Data Dashboard admin (PRD hal. 12, kelompok I). Hanya membaca; aturan hitung ada di lib/hitung. */
export interface BarisTahanan extends BarisTransaksi { batasBayar: string; dpNominal: number | null }
export interface DataDashboard {
  angka: { ularReady: number; bookingAktif: number; menungguKonfirmasi: number; omzetBersih: number };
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
  const omzet = hitungOmzetBulan(masukan, bulanWIB(new Date()));

  const peta = new Map(orders.map((o) => [o.id, o]));
  const tahanan: BarisTahanan[] = p.tahananHabis
    .map((b) => ({ ...b, batasBayar: peta.get(b.id)?.batas_bayar ?? "", dpNominal: peta.get(b.id)?.dp_nominal ?? null }))
    .sort((a, b) => a.batasBayar.localeCompare(b.batasBayar));
  // Refund belum ditandai: PO/order batal/kedaluwarsa dan retur. Booking tidak ikut (DP hangus, tanpa refund).
  const refund = [...po, ...pembelian, ...booking].filter((b) => b.refundBelum && b.tipe !== "booking");

  return {
    angka: { ularReady: ular.filter((u) => u.status.kode === "ready").length, bookingAktif: tab.booking, menungguKonfirmasi: tab.menunggu, omzetBersih: omzet.bersih },
    tindakan: {
      menunggu: [...p.menungguKonfirmasi].sort((a, b) => a.dibuat_pada.localeCompare(b.dibuat_pada)),
      tahanan,
      h3: [...p.h3].sort((a, b) => (a.sisaHari ?? 99) - (b.sisaHari ?? 99)),
      refund,
    },
  };
}
