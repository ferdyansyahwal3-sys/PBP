import type { Order, Payment } from "./types";

/**
 * Omzet bulanan menurut PRD §5.9 (hanya tipe, tanpa impor nilai: bisa dites di Node).
 * - Diakui saat transaksi lunas (tanggal acc pembayaran penuh/pelunasan).
 * - Omzet kotor = total transaksi lunas (+ DP booking hangus pada tanggal kedaluwarsa/batal).
 * - Omzet bersih = kotor − ongkir aktual (kosong = ongkir yang ditagih).
 * - Retur: pendapatan dibatalkan pada tanggal retur (ongkir aktual tetap menjadi beban).
 */
export interface OmzetBulan { kotor: number; bersih: number }

/** Kunci bulan "YYYY-MM" menurut WIB (UTC+7). */
export function bulanWIB(iso: string | Date): string {
  const t = typeof iso === "string" ? new Date(iso) : iso;
  return new Date(t.getTime() + 7 * 3_600_000).toISOString().slice(0, 7);
}

export interface MasukanOmzet {
  order: Order;
  payments: Payment[];
  /** tanggal event batal (booking), bila ada */
  batalPada?: string | null;
}

export function hitungOmzetBulan(daftar: MasukanOmzet[], bulan: string): OmzetBulan {
  let kotor = 0, bersih = 0;
  for (const { order: o, payments: ps, batalPada } of daftar) {
    const lunas = ps.find((p) => p.status === "acc" && (p.jenis === "penuh" || p.jenis === "pelunasan"));
    const ongkirBeban = o.ongkir_aktual ?? o.ongkir ?? 0;
    if (lunas?.dikonfirmasi_pada && bulanWIB(lunas.dikonfirmasi_pada) === bulan) {
      kotor += o.total;
      bersih += o.total - ongkirBeban;
    }
    if (o.status === "retur" && o.retur_pada && lunas && bulanWIB(o.retur_pada) === bulan) {
      kotor -= o.total;
      bersih -= o.total;
    }
    // DP booking hangus: kedaluwarsa (tanpa pelunasan) atau dibatalkan setelah DP di-acc
    const dp = ps.filter((p) => p.status === "acc" && p.jenis === "dp").reduce((a, p) => a + p.nominal, 0);
    if (o.tipe === "booking" && dp > 0 && !lunas) {
      const tgl = o.status === "batal" ? batalPada : o.status === "kedaluwarsa" || (o.booking_batas && new Date(o.booking_batas) <= new Date()) ? o.booking_batas : null;
      if (tgl && bulanWIB(tgl) === bulan && o.status !== "retur") { kotor += dp; bersih += dp; }
    }
  }
  return { kotor, bersih };
}
