import type { PulauKunci } from "./pulau";
import type { Region } from "./types";

/** Kode provinsi (2 digit) → pulau. Sumber: tabel regions (0004). */
export function pulauDariKode(kode: string): PulauKunci {
  const n = Number(kode);
  if (n >= 11 && n <= 21) return "sumatra";
  if (n >= 31 && n <= 36) return "jawa";
  if (n === 51) return "bali";
  if (n >= 52 && n <= 53) return "nusa_tenggara";
  if (n >= 61 && n <= 65) return "kalimantan";
  if (n >= 71 && n <= 76) return "sulawesi";
  if (n >= 81 && n <= 82) return "maluku";
  return "papua";
}


/** Salinan seed `regions` (supabase/migrations/0004) untuk mode mock. Bukan sumber kebenaran di Supabase. */
const DASAR: Omit<Region, "pulau">[] = [
  { kode: "11", provinsi: "Aceh" },
  { kode: "12", provinsi: "Sumatera Utara" },
  { kode: "13", provinsi: "Sumatera Barat" },
  { kode: "14", provinsi: "Riau" },
  { kode: "15", provinsi: "Jambi" },
  { kode: "16", provinsi: "Sumatera Selatan" },
  { kode: "17", provinsi: "Bengkulu" },
  { kode: "18", provinsi: "Lampung" },
  { kode: "19", provinsi: "Kepulauan Bangka Belitung" },
  { kode: "21", provinsi: "Kepulauan Riau" },
  { kode: "31", provinsi: "DKI Jakarta" },
  { kode: "32", provinsi: "Jawa Barat" },
  { kode: "33", provinsi: "Jawa Tengah" },
  { kode: "34", provinsi: "DI Yogyakarta" },
  { kode: "35", provinsi: "Jawa Timur" },
  { kode: "36", provinsi: "Banten" },
  { kode: "51", provinsi: "Bali" },
  { kode: "52", provinsi: "Nusa Tenggara Barat" },
  { kode: "53", provinsi: "Nusa Tenggara Timur" },
  { kode: "61", provinsi: "Kalimantan Barat" },
  { kode: "62", provinsi: "Kalimantan Tengah" },
  { kode: "63", provinsi: "Kalimantan Selatan" },
  { kode: "64", provinsi: "Kalimantan Timur" },
  { kode: "65", provinsi: "Kalimantan Utara" },
  { kode: "71", provinsi: "Sulawesi Utara" },
  { kode: "72", provinsi: "Sulawesi Tengah" },
  { kode: "73", provinsi: "Sulawesi Selatan" },
  { kode: "74", provinsi: "Sulawesi Tenggara" },
  { kode: "75", provinsi: "Gorontalo" },
  { kode: "76", provinsi: "Sulawesi Barat" },
  { kode: "81", provinsi: "Maluku" },
  { kode: "82", provinsi: "Maluku Utara" },
  { kode: "91", provinsi: "Papua" },
  { kode: "92", provinsi: "Papua Barat" },
  { kode: "93", provinsi: "Papua Selatan" },
  { kode: "94", provinsi: "Papua Tengah" },
  { kode: "95", provinsi: "Papua Pegunungan" },
  { kode: "96", provinsi: "Papua Barat Daya" },
];

export const REGIONS: Region[] = DASAR.map((r) => ({ ...r, pulau: pulauDariKode(r.kode) }));
