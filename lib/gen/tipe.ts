/** Tipe data kalkulator gen (kelompok B). Murni tipe: aman dipakai di server dan klien. */

export type TipePewarisan =
  | "recessive"
  | "dominant"
  | "codominant"
  | "incomplete-dominant"
  | "tidak diketahui"
  | "other";

export type TingkatRisiko = "letal" | "berat" | "sedang";

export interface Risiko {
  tingkat: TingkatRisiko;
  /** kalimat dari data sumber, apa adanya */
  efek: string;
  /** true bila sumbernya hanya sebagian forum / belum dipastikan */
  belumPasti: boolean;
  sumber: string[];
}

export interface Gen {
  id: string;
  nama: string;
  /** nama lain yang sama morph (Coral Glow, Whitesmoke, …) — hanya untuk pencarian & keterangan */
  alias: string[];
  tipe: TipePewarisan;
  /** terverifikasi | forum | forum_kompleks | belum_diverifikasi | tidak_diketahui */
  tipeStatus: string;
  /** false = tipe pewarisan tidak diketahui → TIDAK ikut dihitung, ditandai "data belum pasti" */
  tipePasti: boolean;
  kompleks: string | null;
  /** kunci lokus: nama kompleks alel, atau nama gen sendiri */
  lokus: string;
  /** bila gen ini sebenarnya alel gen lain (mis. Butter = Lesser) */
  samaDengan: string | null;
  allelic: string[];
  /** nama anak bentuk super / homozigot; null = tidak tercatat */
  superNama: string | null;
  superCatatan: string | null;
  /** homozigot tampak sama dengan satu salinan (Pinstripe) */
  superSamaVisual: boolean;
  /** nama/efek bentuk super belum pasti di sumber (sumber saling bertentangan) */
  superBelumPasti: boolean;
  /** true / false / null (= tidak diketahui) */
  lethal: boolean | null;
  masalahKesehatan: string | null;
  /** risiko gen yang tidak bisa dihitung (tipe pewarisan tidak diketahui), mis. Desert */
  catatanRisiko: string | null;
  ciriVisual: string | null;
  catatan: string | null;
  /** catatan konflik antarsumber, dari data sumber */
  konflik: string[];
  statusData: "ok" | "cek";
  sumber: string[];
}

/** Pengecualian untuk genotipe anak tertentu (pasangan alel di satu lokus). A = B berarti homozigot. */
export interface AturanPasangan {
  a: string;
  b: string;
  /** nama visual khusus (Karma, Crystal, Puma, …) */
  nama: string | null;
  risiko: Risiko | null;
  catatan: string | null;
  sumber: string[];
}

export interface DataGen {
  versi: string;
  genes: Gen[];
  aturan: AturanPasangan[];
  catatanUmum: string[];
}

/** Bentuk induk per gen. */
export type Bentuk = "visual" | "super" | "het" | "pos66" | "pos50";

export interface Pilihan {
  gen: string;
  bentuk: Bentuk;
}

export interface TokenAnak {
  /** teks yang tampil di nama (mis. "Pastel", "Super Pastel", "het Pied") */
  teks: string;
  jenis: "tampak" | "het";
  gen: string;
}

export interface BarisAnak {
  nama: string;
  /** 0–1 */
  peluang: number;
  risiko: (Risiko & { sebab: string })[];
  /** ada bagian yang namanya/efeknya belum pasti di data */
  belumPasti: string[];
}

export interface HasilHitung {
  ok: true;
  detail: BarisAnak[];
  tampilan: BarisAnak[];
  /** gen yang dipilih tetapi tipe pewarisannya belum diketahui: tidak ikut dihitung */
  tidakDihitung: { gen: string; induk: "jantan" | "betina"; alasan: string }[];
  /** jumlah peluang anak berisiko letal (0–1) */
  peluangLetal: number;
}

export interface GalatHitung {
  ok: false;
  pesan: string;
}
