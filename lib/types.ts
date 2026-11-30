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

/** Baris tabel `snakes` (hanya admin yang boleh membaca catatan_internal dan modal). */
export interface Snake {
  id: string;
  slug: string;
  nama: string;
  morph: string;
  het_info: string | null;
  jenis_kelamin: JenisKelamin;
  usia: string | null;
  berat_gram: number;
  berat_diukur_pada: string | null;
  harga: number;
  status_dasar: StatusDasar;
  tampil: boolean;
  unggulan_urutan: 1 | 2 | 3 | null;
  po_estimasi: string | null;
  asal: Asal | null;
  garansi: string | null;
  status_makan: string | null;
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
  tema_tampilan: "konsep3" | "konsep4";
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

export interface UlarInput {
  id?: string;
  nama: string;
  slug: string;
  morph: string;
  het_info: string | null;
  jenis_kelamin: JenisKelamin;
  usia: string | null;
  berat_gram: number;
  berat_diukur_pada: string | null;
  harga: number;
  status_dasar: StatusDasar;
  po_estimasi: string | null;
  asal: Asal | null;
  garansi: string | null;
  status_makan: string | null;
  deskripsi: string | null;
  tampil: boolean;
  unggulan_urutan: 1 | 2 | 3 | null;
  catatan_internal: string | null;
  modal: number | null;
  media: MediaInput[];
}
