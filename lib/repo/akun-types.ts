/** Tipe akun pembeli (Revisi 1 E). Hanya tipe dan konstanta, aman diimpor dari komponen klien. */
export interface Pembeli { id: string; email: string; nama: string }

/** Data yang disimpan otomatis ke akun dan dipakai mengisi form order berikutnya (S6). */
export const KOLOM_PROFIL = ["nama", "hp", "email", "provinsi", "kota", "kecamatan", "kelurahan", "jalan", "rt", "rw", "kode_pos"] as const;
export type Profil = Record<(typeof KOLOM_PROFIL)[number], string>;

export function jadiProfil(x: Partial<Record<string, unknown>>): Profil {
  return Object.fromEntries(KOLOM_PROFIL.map((k) => [k, typeof x[k] === "string" ? (x[k] as string).trim() : ""])) as Profil;
}

export type HasilAkun =
  | { ok: true; pembeli: Pembeli; baru: boolean }
  | { ok: false; error: string; konfirmasi?: boolean; terdaftar?: boolean };

export interface PesananAkun { kode: string; tipe: string; label: string; status: string; namaUlar: string; total: number; dibuat_pada: string }

export interface PenyimpanAkun {
  sesi(): Promise<Pembeli | null>;
  daftar(p: { nama: string; email: string; password: string }): Promise<HasilAkun>;
  masuk(email: string, password: string): Promise<HasilAkun>;
  keluar(): Promise<void>;
  profil(id: string): Promise<Profil | null>;
  simpanProfil(id: string, p: Profil): Promise<void>;
  /** Menempelkan pesanan ke akun, hanya bila pesanan belum punya pemilik. */
  hubungkan(id: string, kode: string): Promise<void>;
  pesananMilik(id: string): Promise<import("../hitung/types").Order[]>;
}
