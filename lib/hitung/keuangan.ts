import type { Order, OngkirTambahan, Payment } from "./types";

/**
 * SATU-SATUNYA mesin hitung keuangan (PRD §5.9), dipakai Dashboard, Laporan, dan Keuangan.
 * Hanya impor tipe, supaya bisa dites langsung di Node. Semua tanggal = "YYYY-MM-DD" menurut WIB.
 */
export function tanggalWIB(iso: string | Date): string {
  const t = typeof iso === "string" ? new Date(iso) : iso;
  return new Date(t.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);
}
export const bulanWIB = (iso: string | Date) => tanggalWIB(iso).slice(0, 7);

export interface MasukanOmzet {
  /** `status` harus status turunan (statusOrder), bukan salinan di tabel */
  order: Order;
  payments: Payment[];
  tambahan?: OngkirTambahan[];
  batalPada?: string | null;
  kirimPada?: string | null;
  /** modal ular; null/undefined = belum diisi */
  modal?: number | null;
}

export type PosLaba = "penjualan" | "makan" | "ongkir" | "dp_hangus" | "retur" | "ongkir_aktual" | "hpp";
/** `nilai` bertanda: pendapatan positif, potongan dan biaya negatif. */
export interface Entri { tgl: string; pos: PosLaba; nilai: number; orderId: string }

const pelunas = (ps: Payment[]) => ps.find((p) => p.status === "acc" && (p.jenis === "penuh" || p.jenis === "pelunasan") && p.dikonfirmasi_pada);
const tambahanAcc = (m: MasukanOmzet) => (m.tambahan ?? []).filter((t) => t.status === "acc" && t.dikonfirmasi_pada);

/** Tanggal penjualan diakui; null bila belum lunas atau transaksinya dibatalkan. */
export function tanggalLunas(m: MasukanOmzet): string | null {
  const l = pelunas(m.payments);
  return l && m.order.status !== "batal" ? tanggalWIB(l.dikonfirmasi_pada!) : null;
}

export function entriLaba(m: MasukanOmzet): Entri[] {
  const o = m.order;
  const hasil: Entri[] = [];
  const catat = (tgl: string, pos: PosLaba, nilai: number) => { if (nilai !== 0) hasil.push({ tgl, pos, nilai, orderId: o.id }); };

  const lunas = tanggalLunas(m);
  if (lunas) {
    const ongkir = o.ongkir ?? 0, makan = o.biaya_makan ?? 0;
    catat(lunas, "penjualan", o.total - ongkir - makan);
    catat(lunas, "makan", makan);
    catat(lunas, "ongkir", ongkir);
    // Ongkir aktual kosong = dianggap sama dengan yang ditagih (termasuk ongkir tambahan).
    catat(lunas, "ongkir_aktual", -(o.ongkir_aktual ?? ongkir));
    catat(lunas, "hpp", -(m.modal ?? 0));
    for (const t of tambahanAcc(m)) {
      const tgl = tanggalWIB(t.dikonfirmasi_pada!);
      catat(tgl, "ongkir", t.nominal);
      if (o.ongkir_aktual == null) catat(tgl, "ongkir_aktual", -t.nominal);
    }
    // Retur: pendapatan dibatalkan pada tanggal retur; modal dan ongkir aktual tetap beban.
    if (o.status === "retur" && o.retur_pada)
      catat(tanggalWIB(o.retur_pada), "retur", -(o.total + tambahanAcc(m).reduce((a, t) => a + t.nominal, 0)));
  }

  // DP booking hangus: kedaluwarsa tanpa pelunasan, atau booking dibatalkan setelah DP di-acc.
  const dp = m.payments.filter((p) => p.status === "acc" && p.jenis === "dp").reduce((a, p) => a + p.nominal, 0);
  if (o.tipe === "booking" && dp > 0 && !lunas) {
    const kapan = o.status === "batal" ? m.batalPada : o.status === "kedaluwarsa" ? o.booking_batas : null;
    if (kapan) catat(tanggalWIB(kapan), "dp_hangus", dp);
  }
  return hasil;
}

export interface Pengeluaran { tanggal: string; kategori_id: string | null; nominal: number }

export interface LabaRugi {
  penjualan: number; makan: number; ongkir: number; dpHangus: number; retur: number;
  kotor: number; ongkirAktual: number; bersih: number; hpp: number; labaKotor: number;
  /** beban operasional per kategori_id (positif) */
  beban: Record<string, number>; totalBeban: number; labaBersih: number;
  /** laba bersih ÷ omzet bersih; null bila omzet bersih 0 atau minus */
  margin: number | null;
}

/** Laba rugi untuk rentang tanggal (inklusif). `ongkirAktual` dan `hpp` dikembalikan sebagai angka positif. */
export function labaRugi(entri: Entri[], pengeluaran: Pengeluaran[], dari: string, sampai: string): LabaRugi {
  const di = (t: string) => t >= dari && t <= sampai;
  const j: Record<PosLaba, number> = { penjualan: 0, makan: 0, ongkir: 0, dp_hangus: 0, retur: 0, ongkir_aktual: 0, hpp: 0 };
  for (const e of entri) if (di(e.tgl)) j[e.pos] += e.nilai;
  const beban: Record<string, number> = {};
  for (const p of pengeluaran) if (di(p.tanggal)) beban[p.kategori_id ?? ""] = (beban[p.kategori_id ?? ""] ?? 0) + p.nominal;
  const totalBeban = Object.values(beban).reduce((a, n) => a + n, 0);
  const kotor = j.penjualan + j.makan + j.ongkir + j.dp_hangus + j.retur;
  const bersih = kotor + j.ongkir_aktual;
  const labaKotor = bersih + j.hpp;
  const labaBersih = labaKotor - totalBeban;
  return {
    penjualan: j.penjualan, makan: j.makan, ongkir: j.ongkir, dpHangus: j.dp_hangus, retur: j.retur,
    kotor, ongkirAktual: 0 - j.ongkir_aktual, bersih, hpp: 0 - j.hpp, labaKotor, beban, totalBeban, labaBersih,
    margin: bersih > 0 ? labaBersih / bersih : null,
  };
}

export function hitungOmzetBulan(daftar: MasukanOmzet[], bulan: string): { kotor: number; bersih: number } {
  const r = labaRugi(daftar.flatMap(entriLaba), [], `${bulan}-01`, `${bulan}-31`);
  return { kotor: r.kotor, bersih: r.bersih };
}

export type JenisKas = "pembayaran" | "refund" | "ongkir_aktual" | "pengeluaran";
/** `nilai` positif = uang masuk, negatif = keluar. */
export interface Kas { tgl: string; jenis: JenisKas; nilai: number; orderId: string | null; rekening: string | null; keterangan: string }

export function entriKas(m: MasukanOmzet): Kas[] {
  const o = m.order;
  const hasil: Kas[] = [];
  const NAMA = { penuh: "Pembayaran penuh", dp: "DP", pelunasan: "Pelunasan" } as const;
  const catat = (waktu: string, jenis: JenisKas, nilai: number, rekening: string | null, keterangan: string) =>
    hasil.push({ tgl: tanggalWIB(waktu), jenis, nilai, orderId: o.id, rekening, keterangan });
  for (const p of m.payments) if (p.status === "acc" && p.dikonfirmasi_pada) catat(p.dikonfirmasi_pada, "pembayaran", p.nominal, p.rekening_tujuan, NAMA[p.jenis]);
  for (const t of tambahanAcc(m)) catat(t.dikonfirmasi_pada!, "pembayaran", t.nominal, t.rekening_tujuan, "Ongkir tambahan");
  if (o.refund_pada && o.refund_nominal) catat(o.refund_pada, "refund", -o.refund_nominal, null, "Refund");
  const kirim = m.kirimPada ?? pelunas(m.payments)?.dikonfirmasi_pada;
  if (o.ongkir_aktual && kirim) catat(kirim, "ongkir_aktual", -o.ongkir_aktual, null, "Ongkir ke ekspedisi");
  return hasil;
}

// ---------- periode ----------
export const PERIODE = [
  ["bulan-ini", "Bulan ini"], ["bulan-lalu", "Bulan lalu"], ["3", "3 bulan"], ["6", "6 bulan"], ["12", "12 bulan"], ["tahun-ini", "Tahun ini"], ["tanggal", "Pilih tanggal"],
] as const;
export type KodePeriode = (typeof PERIODE)[number][0];
export interface Periode { kode: KodePeriode; dari: string; sampai: string; dariLalu: string; sampaiLalu: string }

const NAMA_BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export const labelBulan = (b: string, tahun = false) => NAMA_BULAN[Number(b.slice(5, 7)) - 1] + (tahun ? ` ${b.slice(0, 4)}` : "");
export const labelTanggal = (t: string) => `${Number(t.slice(8, 10))} ${labelBulan(t)} ${t.slice(0, 4)}`;

export function geserBulan(bulan: string, n: number): string {
  return new Date(Date.UTC(Number(bulan.slice(0, 4)), Number(bulan.slice(5, 7)) - 1 + n, 1)).toISOString().slice(0, 7);
}
export const akhirBulan = (bulan: string) => new Date(Date.UTC(Number(bulan.slice(0, 4)), Number(bulan.slice(5, 7)), 0)).toISOString().slice(0, 10);
const geserHari = (t: string, n: number) => new Date(Date.parse(`${t}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const tanggalSah = (t: string | undefined): t is string => !!t && /^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(Date.parse(`${t}T00:00:00Z`)) && geserHari(t, 0) === t && t >= "2020-01-01" && t <= "2099-12-31";

export function periodeDari(p: { periode?: string; dari?: string; sampai?: string }, sekarang: Date = new Date()): Periode {
  const kini = bulanWIB(sekarang);
  let kode = (PERIODE.find(([k]) => k === p.periode)?.[0] ?? "bulan-ini") as KodePeriode;
  if (kode === "tanggal") {
    if (tanggalSah(p.dari) && tanggalSah(p.sampai)) {
      const [dari, sampai] = p.dari <= p.sampai ? [p.dari, p.sampai] : [p.sampai, p.dari];
      const hari = (Date.parse(sampai) - Date.parse(dari)) / 86_400_000 + 1;
      return { kode, dari, sampai, dariLalu: geserHari(dari, -hari), sampaiLalu: geserHari(dari, -1) };
    }
    kode = "bulan-ini";
  }
  const akhir = kode === "bulan-lalu" ? geserBulan(kini, -1) : kini;
  const n = kode === "3" ? 3 : kode === "6" ? 6 : kode === "12" ? 12 : kode === "tahun-ini" ? Number(kini.slice(5, 7)) : 1;
  const awal = geserBulan(akhir, 1 - n);
  return { kode, dari: `${awal}-01`, sampai: akhirBulan(akhir), dariLalu: `${geserBulan(awal, -n)}-01`, sampaiLalu: akhirBulan(geserBulan(awal, -1)) };
}

/** Daftar bulan "YYYY-MM" yang tersentuh rentang, terlama dulu (maks 36). `minimal` menambah bulan sebelumnya. */
export function bulanDalam(dari: string, sampai: string, minimal = 1): string[] {
  const akhir = sampai.slice(0, 7);
  const daftar = [akhir];
  while (daftar.length < 36 && (daftar[0] > dari.slice(0, 7) || daftar.length < minimal)) daftar.unshift(geserBulan(daftar[0], -1));
  return daftar;
}

/** Perubahan dibanding periode sebelumnya dalam persen; null bila pembanding 0. */
export const persenUbah = (kini: number, lalu: number) => (lalu === 0 ? null : Math.round(((kini - lalu) / Math.abs(lalu)) * 100));

/** CSV aman dibuka di Excel: teks yang diawali = + - @ diberi apostrof (angka tetap angka). */
export function csv(baris: (string | number | null)[][]): string {
  const sel = (v: string | number | null) => {
    if (typeof v === "number") return String(v);
    const s = /^[=+\-@\t\r]/.test(v ?? "") ? `'${v}` : (v ?? "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + baris.map((b) => b.map(sel).join(",")).join("\r\n");
}
