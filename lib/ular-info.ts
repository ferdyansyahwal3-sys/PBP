import type { JenisPakan, Pakan } from "./types";

/** Data ular Revisi 1: ukuran pakan (PRD v0.13, aset/revisi-1/ukuran-pakan.jpg) dan format tanggal. Data murni, aman di klien. */
const BERSAPIH = ["Pinkies", "Pinkbul", "Sapih", "Jumper", "Small", "Medium", "Dewasa", "Afkir"] as const;

export const KATEGORI_PAKAN: { kunci: keyof Pakan; label: string; ukuran: readonly string[] }[] = [
  { kunci: "asf", label: "ASF", ukuran: BERSAPIH },
  { kunci: "rat", label: "Rat", ukuran: BERSAPIH },
  { kunci: "mencit", label: "Mencit", ukuran: BERSAPIH.filter((u) => u !== "Sapih") },
];

export const JENIS_PAKAN: Record<JenisPakan, string> = { frozen: "Frozen", live: "Live" };
/** "Frozen, Live" dalam urutan baku; kosong → "". */
export const formatJenisPakan = (j: readonly JenisPakan[] | null | undefined) =>
  (Object.keys(JENIS_PAKAN) as JenisPakan[]).filter((k) => j?.includes(k)).map((k) => JENIS_PAKAN[k]).join(", ");
export const MAKS_PAKAN = 2;
export const MAKS_JANTAN = 2;
export const pakanKosong = (): Pakan => ({ asf: [], rat: [], mencit: [] });

/** Hanya kategori yang dipilih, ukuran urut sesuai daftar: [["ASF", "Jumper, Small"], ["Mencit", "Dewasa"]]. */
export function daftarPakan(p: Pakan | null | undefined): [string, string][] {
  return KATEGORI_PAKAN.flatMap(({ kunci, label, ukuran }) => {
    const pilih = ukuran.filter((u) => p?.[kunci]?.includes(u));
    return pilih.length ? [[label, pilih.join(", ")] as [string, string]] : [];
  });
}

/** "ASF: Jumper, Small · Mencit: Dewasa"; kosong → "". */
export const formatPakan = (p: Pakan | null | undefined) => daftarPakan(p).map(([k, v]) => `${k}: ${v}`).join(" · ");

const BULAN = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** True bila "YYYY-MM-DD" benar-benar tanggal yang ada. */
export function tanggalSah(t: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
  const d = new Date(`${t}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === t;
}

/** "2027-01-15" → "15 Januari 2027". Tanggal kalender, tidak digeser zona waktu. */
export const formatTanggal = (t: string) => (tanggalSah(t) ? BULAN.format(new Date(`${t}T00:00:00Z`)) : t);

/** Tanggal hari ini di Jakarta, "YYYY-MM-DD". */
export const hariIni = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
