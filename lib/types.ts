export type StatusDasar = "tersedia" | "po";
export type JenisKelamin = "Jantan" | "Betina" | "Belum diketahui";
export type Asal = "CB" | "WC";

export interface Media {
  id: string;
  snake_id: string;
  tipe: "foto" | "video";
  url: string;
  poster_url: string | null;
  urutan: number;
}

/** Indukan (Revisi 1): nama wajib, morph dan foto opsional. */
export interface Induk {
  nama: string;
  morph: string | null;
  foto_url: string | null;
}

/** Ukuran pakan yang dipilih per kategori, maksimal 2 (daftar sah: lib/ular-info.ts). */
export interface Pakan {
  asf: string[];
  rat: string[];
  mencit: string[];
}

export type JenisPakan = "frozen" | "live";

/** Field Revisi 1 pada ular (+ jenis pakan dan harga coret). */
export interface DataUlarRev1 {
  tanggal_lahir: string | null; // YYYY-MM-DD
  parent_betina: Induk | null;
  parent_jantan: Induk[]; // maks 2
  pakan: Pakan;
  pakan_jenis: JenisPakan[]; // boleh dua-duanya; kosong = belum diisi
  harga_coret: number | null; // harga lama yang dicoret di web; selalu > harga, tidak ikut transaksi
  minus_info: string | null; // ada isi = ular punya minus
  po_estimasi_tanggal: string | null; // YYYY-MM-DD
}

/** Baris tabel `snakes` (hanya admin yang boleh membaca catatan_internal dan modal). */
export interface Snake extends DataUlarRev1 {
  id: string;
  slug: string;
  nama: string;
  morph: string;
  het_info: string | null;
  jenis_kelamin: JenisKelamin;
  berat_gram: number;
  berat_diukur_pada: string | null;
  harga: number;
  status_dasar: StatusDasar;
  tampil: boolean;
  unggulan_urutan: 1 | 2 | 3 | null;
  po_estimasi: string | null;
  asal: Asal | null;
  garansi: string | null;
  deskripsi: string | null;
  catatan_internal: string | null;
  modal: number | null;
  dibuat_pada: string;
}

export type KodeStatus = "ready" | "po" | "po_dipesan" | "ditahan" | "dibooking" | "sold";
export interface StatusUlar {
  kode: KodeStatus;
  label: string;
  /** sisa hari masa booking (hanya dibooking) */
  sisaHari?: number;
}

/** Ular untuk web publik: tanpa field internal, dengan status yang sudah dihitung. */
export type UlarPublik = Omit<Snake, "catatan_internal" | "modal" | "tampil"> & {
  media: Media[];
  status: StatusUlar;
};

/** Ular untuk admin: lengkap + status. */
export type UlarAdmin = Snake & { media: Media[]; status: StatusUlar };

export interface SettingsPublik {
  wa: string;
  pesan_wa_default: string;
  instagram: string | null;
  tiktok: string | null;
  tema_tampilan: "konsep3" | "konsep4" | "konsep5";
}

export interface KontenBeranda {
  eyebrow: string;
  judul_awal: string;
  judul_miring: string;
  judul_akhir: string;
  deskripsi: string;
  cara_judul_awal: string;
  cara_judul_miring: string;
  cara_judul_akhir: string;
  cara_deskripsi: string;
  langkah: { judul: string; isi: string }[];
}

export interface MediaInput {
  tipe: "foto" | "video";
  url: string;
  poster_url: string | null;
}

export interface UlarInput extends DataUlarRev1 {
  id?: string;
  nama: string;
  slug: string;
  morph: string;
  het_info: string | null;
  jenis_kelamin: JenisKelamin;
  berat_gram: number;
  berat_diukur_pada: string | null;
  harga: number;
  status_dasar: StatusDasar;
  po_estimasi: string | null;
  asal: Asal | null;
  garansi: string | null;
  deskripsi: string | null;
  tampil: boolean;
  unggulan_urutan: 1 | 2 | 3 | null;
  catatan_internal: string | null;
  modal: number | null;
  media: MediaInput[];
}
