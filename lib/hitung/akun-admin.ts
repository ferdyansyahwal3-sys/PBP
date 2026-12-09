/**
 * Logika murni halaman admin "Akun" (tanpa akses data, bisa diuji): menyaring, mengurutkan, meringkas.
 * Tidak pernah memegang password atau hash; hanya data yang memang boleh dilihat admin.
 */
export interface AkunAdmin {
  id: string;
  nama: string;
  email: string;
  hp: string;
  /** alamat dari profil akun (satu baris), kosong bila belum diisi */
  alamat: string;
  /** cara mendaftar */
  lewat: "email" | "google";
  dibuat_pada: string;
  masuk_terakhir: string | null;
  jumlahPesanan: number;
}

export type UrutAkun = "terbaru" | "terlama" | "masuk" | "pesanan";
export const URUT_AKUN: { id: UrutAkun; label: string }[] = [
  { id: "terbaru", label: "Daftar terbaru" },
  { id: "terlama", label: "Daftar terlama" },
  { id: "masuk", label: "Terakhir masuk" },
  { id: "pesanan", label: "Pesanan terbanyak" },
];
export const jadiUrut = (v: unknown): UrutAkun => URUT_AKUN.find((u) => u.id === v)?.id ?? "terbaru";

const kecil = (s: string) => s.toLowerCase();
/** Nomor dibandingkan tanpa spasi/tanda: "0812-3456" cocok dengan "08123456". */
const digit = (s: string) => s.replace(/\D/g, "");

export function cariAkun(daftar: AkunAdmin[], q: string | undefined): AkunAdmin[] {
  const k = kecil((q ?? "").trim());
  if (!k) return daftar;
  const d = digit(k);
  return daftar.filter((a) => kecil(a.nama).includes(k) || kecil(a.email).includes(k) || (d.length >= 3 && digit(a.hp).includes(d)));
}

export function urutkanAkun(daftar: AkunAdmin[], urut: UrutAkun): AkunAdmin[] {
  const tgl = (a: AkunAdmin) => a.dibuat_pada;
  const salin = [...daftar];
  switch (urut) {
    case "terlama": return salin.sort((a, b) => tgl(a).localeCompare(tgl(b)));
    case "masuk": return salin.sort((a, b) => (b.masuk_terakhir ?? "").localeCompare(a.masuk_terakhir ?? "") || tgl(b).localeCompare(tgl(a)));
    case "pesanan": return salin.sort((a, b) => b.jumlahPesanan - a.jumlahPesanan || tgl(b).localeCompare(tgl(a)));
    default: return salin.sort((a, b) => tgl(b).localeCompare(tgl(a)));
  }
}

export interface RingkasanAkun { total: number; mingguIni: number; punyaPesanan: number; aktif30Hari: number }
const HARI = 24 * 60 * 60 * 1000;

/** "Minggu ini" = 7 hari terakhir (bukan minggu kalender), supaya angkanya tidak nol tiap Senin. */
export function ringkasAkun(daftar: AkunAdmin[], sekarang: number): RingkasanAkun {
  const sejak = (iso: string | null, hari: number) => iso !== null && sekarang - Date.parse(iso) <= hari * HARI;
  return {
    total: daftar.length,
    mingguIni: daftar.filter((a) => sejak(a.dibuat_pada, 7)).length,
    punyaPesanan: daftar.filter((a) => a.jumlahPesanan > 0).length,
    aktif30Hari: daftar.filter((a) => sejak(a.masuk_terakhir, 30)).length,
  };
}

/** Nomor isian bebas → format wa.me ("0857 1111-2222" → "6285711112222"). Kosong bila terlalu pendek. */
export function nomorWA(hp: string): string {
  const d = hp.replace(/\D/g, "");
  const n = d.startsWith("62") ? d : d.startsWith("0") ? `62${d.slice(1)}` : d.startsWith("8") ? `62${d}` : d;
  return n.length >= 9 ? n : "";
}

/** Profil → satu baris alamat: "Jl. A No. 1, RT 02/RW 03, Kel. X, Kec. Y, Kota, Provinsi 12345". Bagian kosong dilewati. */
export function susunAlamat(p: Partial<Record<string, string | null | undefined>> | null | undefined): string {
  if (!p) return "";
  const v = (k: string) => (p[k] ?? "").trim();
  const rtrw = v("rt") || v("rw") ? `RT ${v("rt") || "-"}/RW ${v("rw") || "-"}` : "";
  const prov = [v("provinsi"), v("kode_pos")].filter(Boolean).join(" ");
  return [v("jalan"), rtrw, v("kelurahan") && `Kel. ${v("kelurahan")}`, v("kecamatan") && `Kec. ${v("kecamatan")}`, v("kota"), prov].filter(Boolean).join(", ");
}
