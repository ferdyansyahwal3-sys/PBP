/** Aturan kode diskon (dipakai server dan layar admin). Tanggal = tanggal WIB, mulai dan selesai ikut dihitung. */
export interface KodeDiskon {
  id: string; kode: string; potongan: number; mulai: string; selesai: string; kuota: number; aktif: boolean; dibuat_pada: string;
}
export type StatusDiskon = "aktif" | "nonaktif" | "terjadwal" | "berakhir" | "habis";

export const rapikanKode = (s: string) => s.replace(/\s+/g, "").toUpperCase();
export const hariWIB = (d = new Date()) => new Date(d.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);

export function statusDiskon(k: KodeDiskon, terpakai: number, hariIni = hariWIB()): StatusDiskon {
  if (hariIni > k.selesai) return "berakhir";
  if (!k.aktif) return "nonaktif";
  if (terpakai >= k.kuota) return "habis";
  return hariIni < k.mulai ? "terjadwal" : "aktif";
}

export function cekDiskon(k: KodeDiskon | null, terpakai: number, harga: number, hariIni = hariWIB()): { ok: true; potongan: number } | { ok: false; error: string } {
  const st = k ? statusDiskon(k, terpakai, hariIni) : null;
  if (!k || st === "nonaktif") return { ok: false, error: "Kode diskon tidak ditemukan" };
  if (st === "berakhir") return { ok: false, error: "Kode diskon ini sudah berakhir" };
  if (st === "terjadwal") return { ok: false, error: "Kode diskon ini belum berlaku" };
  if (st === "habis") return { ok: false, error: "Kuota kode diskon ini sudah habis" };
  if (k.potongan >= harga) return { ok: false, error: "Kode ini tidak bisa dipakai untuk ular ini" };
  return { ok: true, potongan: k.potongan };
}
