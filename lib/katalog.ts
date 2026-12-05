import { formatRupiah } from "./format";
import { kelompokStatus, sortSoldTerakhir, type KelompokStatus } from "./status";
import type { JenisKelamin, UlarPublik } from "./types";

export type StatusFilter = "semua" | KelompokStatus;
export type Urutan = "terbaru" | "termurah" | "termahal";

export interface FilterKatalog {
  q: string;
  status: StatusFilter;
  jk: JenisKelamin | "";
  morph: string;
  harga: string; // "min-maks", sisi kosong = tanpa batas
  urut: Urutan;
  n: number; // jumlah kartu ditampilkan
}

export const PER_HALAMAN = 12;
/** Jumlah ular terbaru yang tampil di Beranda (Revisi 1). */
export const JUMLAH_BERANDA = 8;

/** Pintasan rentang harga; min dan maks juga bisa diisi bebas. Kedua batas ikut dihitung. */
export const RENTANG_HARGA = [
  { k: "-1000000", label: "Sampai Rp1.000.000" },
  { k: "1000000-2500000", label: "Rp1.000.000 – 2.500.000" },
  { k: "2500000-5000000", label: "Rp2.500.000 – 5.000.000" },
  { k: "5000000-", label: "Mulai Rp5.000.000" },
];

/** "min-maks" dari URL → bentuk baku (angka saja, min ≤ maks). Selain itu "". */
export function bakukanHarga(v: string): string {
  const m = /^(\d{0,12})-(\d{0,12})$/.exec(v);
  if (!m) return "";
  let [min, maks] = [m[1], m[2]].map((x) => (x ? String(Number(x)) : ""));
  if (min && maks && Number(min) > Number(maks)) [min, maks] = [maks, min];
  return min || maks ? `${min}-${maks}` : "";
}

export function labelHarga(harga: string): string {
  if (!harga) return "";
  const preset = RENTANG_HARGA.find((r) => r.k === harga);
  if (preset) return preset.label;
  const [min, maks] = harga.split("-");
  if (min && maks) return `${formatRupiah(Number(min))} – ${formatRupiah(Number(maks))}`;
  return min ? `Mulai ${formatRupiah(Number(min))}` : `Sampai ${formatRupiah(Number(maks))}`;
}

type SP = Record<string, string | string[] | undefined>;
const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Filter, sort, dan kata cari semuanya hidup di URL (PRD §4.2). Nilai tidak dikenal diabaikan. */
export function parseFilter(sp: SP): FilterKatalog {
  const status = satu(sp.status);
  const jk = satu(sp.jk);
  const urut = satu(sp.urut);
  const harga = satu(sp.harga);
  const n = parseInt(satu(sp.n), 10);
  return {
    q: satu(sp.q).trim().slice(0, 80),
    status: (["ready", "po", "dibooking", "sold"] as const).includes(status as KelompokStatus) ? (status as StatusFilter) : "semua",
    jk: (["Jantan", "Betina", "Belum diketahui"] as const).includes(jk as JenisKelamin) ? (jk as JenisKelamin) : "",
    morph: satu(sp.morph).slice(0, 120),
    harga: bakukanHarga(harga),
    urut: urut === "termurah" || urut === "termahal" ? urut : "terbaru",
    n: Number.isFinite(n) && n > PER_HALAMAN ? Math.min(n, 480) : PER_HALAMAN,
  };
}

export function ke_query(f: Partial<FilterKatalog>): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.status && f.status !== "semua") p.set("status", f.status);
  if (f.jk) p.set("jk", f.jk);
  if (f.morph) p.set("morph", f.morph);
  if (f.harga) p.set("harga", f.harga);
  if (f.urut && f.urut !== "terbaru") p.set("urut", f.urut);
  if (f.n && f.n > PER_HALAMAN) p.set("n", String(f.n));
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function jumlahAktif(f: FilterKatalog): number {
  return [f.jk, f.morph, f.harga].filter(Boolean).length;
}

export function hitungJumlahStatus(semua: UlarPublik[]) {
  const j = { semua: semua.length, ready: 0, po: 0, dibooking: 0, sold: 0 };
  for (const u of semua) {
    const k = kelompokStatus(u.status.kode);
    if (k !== "lain") j[k]++;
  }
  return j;
}

export function terapkanFilter(semua: UlarPublik[], f: FilterKatalog): UlarPublik[] {
  const kata = f.q.toLowerCase();
  const [min, maks] = f.harga ? f.harga.split("-").map((x) => (x ? Number(x) : null)) : [null, null];
  let hasil = semua.filter((u) => {
    if (f.status !== "semua" && kelompokStatus(u.status.kode) !== f.status) return false;
    if (f.jk && u.jenis_kelamin !== f.jk) return false;
    if (f.morph && u.morph !== f.morph) return false;
    if (kata && !(u.nama.toLowerCase().includes(kata) || u.morph.toLowerCase().includes(kata))) return false;
    if (min !== null && u.harga < min) return false;
    if (maks !== null && u.harga > maks) return false;
    return true;
  });
  if (f.urut === "termurah") hasil = [...hasil].sort((a, b) => a.harga - b.harga);
  else if (f.urut === "termahal") hasil = [...hasil].sort((a, b) => b.harga - a.harga);
  else hasil = [...hasil].sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada));
  return sortSoldTerakhir(hasil);
}

/** Ular unggulan 1–3; kosong → ular Ready terbaru (PRD §4.2). */
export function pilihUnggulan(semua: UlarPublik[]): (UlarPublik | undefined)[] {
  const hasil: (UlarPublik | undefined)[] = [1, 2, 3].map((n) => semua.find((u) => u.unggulan_urutan === n && u.status.kode !== "sold"));
  const dipakai = new Set(hasil.filter(Boolean).map((u) => u!.id));
  const cadangan = semua.filter((u) => u.status.kode === "ready" && !dipakai.has(u.id));
  return hasil.map((u) => u ?? cadangan.shift());
}
