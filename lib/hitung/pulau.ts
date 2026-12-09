/** Ongkir per pulau (Revisi 1, D2/S2; Revisi 2: Bali dan Nusa Tenggara dipisah): 8 pulau Indonesia. Tarif diisi manual admin per pulau. */
export const PULAU = [
  { kunci: "jawa", label: "Jawa" },
  { kunci: "sumatra", label: "Sumatera" },
  { kunci: "kalimantan", label: "Kalimantan" },
  { kunci: "sulawesi", label: "Sulawesi" },
  { kunci: "bali", label: "Bali" },
  { kunci: "nusa_tenggara", label: "Nusa Tenggara" },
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
