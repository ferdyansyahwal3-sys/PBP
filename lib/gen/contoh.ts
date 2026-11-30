import type { Pilihan } from "./tipe";

/** Contoh cepat (PRD §4.2 no. 4): pasangan sederhana yang menunjukkan tiga jenis hasil. Nama gen harus ada di dataset. */
export interface ContohPasangan {
  label: string;
  jantan: Pilihan[];
  betina: Pilihan[];
}

export const CONTOH: ContohPasangan[] = [
  { label: "Pastel × Pastel", jantan: [{ gen: "Pastel", bentuk: "visual" }], betina: [{ gen: "Pastel", bentuk: "visual" }] },
  { label: "Het Piebald × Het Piebald", jantan: [{ gen: "Piebald", bentuk: "het" }], betina: [{ gen: "Piebald", bentuk: "het" }] },
  { label: "Spider × Spider (ada risiko letal)", jantan: [{ gen: "Spider", bentuk: "visual" }], betina: [{ gen: "Spider", bentuk: "visual" }] },
];
