/** Ongkir per pulau (Revisi 1, D2/S2): 7 kelompok pulau Indonesia. Tarif diisi manual admin per pulau. */
export const PULAU = [
  { kunci: "sumatra", label: "Sumatra" },
  { kunci: "jawa", label: "Jawa" },
  { kunci: "kalimantan", label: "Kalimantan" },
  { kunci: "sulawesi", label: "Sulawesi" },
  { kunci: "bali_nusa_tenggara", label: "Bali dan Nusa Tenggara" },
  { kunci: "maluku", label: "Maluku" },
  { kunci: "papua", label: "Papua" },
] as const;
export type PulauKunci = (typeof PULAU)[number]["kunci"];
export const labelPulau = (k: string) => PULAU.find((p) => p.kunci === k)?.label ?? k;

/** Pilihan kedua: 3 kelompok. Papua dipisah, tidak masuk Luar Pulau Jawa (arahan Ferdy). */
export const KELOMPOK = [
  { kunci: "jawa", label: "Dalam Pulau Jawa" },
  { kunci: "luar_jawa", label: "Luar Pulau Jawa" },
  { kunci: "papua", label: "Papua" },
] as const;
