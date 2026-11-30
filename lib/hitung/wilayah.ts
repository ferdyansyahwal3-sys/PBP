import type { Region } from "./types";

const ALIAS: [RegExp, string][] = [
  [/(daerah khusus (ibukota )?jakarta|special capital region of jakarta|jakarta capital region|^jakarta$)/, "dki jakarta"],
  [/(daerah istimewa yogyakarta|special region of yogyakarta|^yogyakarta$)/, "di yogyakarta"],
  [/(bangka belitung islands|^bangka belitung$)/, "kepulauan bangka belitung"],
  [/riau islands/, "kepulauan riau"],
  [/(central java)/, "jawa tengah"], [/(east java)/, "jawa timur"], [/(west java)/, "jawa barat"],
  [/(north sumatra)/, "sumatera utara"], [/(west sumatra)/, "sumatera barat"], [/(south sumatra)/, "sumatera selatan"],
  [/(west nusa tenggara)/, "nusa tenggara barat"], [/(east nusa tenggara)/, "nusa tenggara timur"],
];

export function normalisasiNama(s: string): string {
  let x = s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
  x = x.replace(/^(provinsi|province of)\s+/, "").replace(/\s+province$/, "");
  for (const [re, ganti] of ALIAS) if (re.test(x)) return ganti;
  return x;
}

/** Cocokkan nama provinsi hasil geocoder ke tabel regions (PRD §5.10). null = biarkan kosong. */
export function cocokProvinsi(nama: string | null | undefined, regions: Region[]): Region | null {
  if (!nama) return null;
  const n = normalisasiNama(nama);
  return regions.find((r) => normalisasiNama(r.provinsi) === n) ?? null;
}

/** Kode ISO 3166-2 (Nominatim `ISO3166-2-lvl4`) → nama provinsi di `regions`. Cadangan bila nama provinsi tidak ada (mis. Jakarta). */
const ISO_PROV: Record<string, string> = {
  "ID-AC": "Aceh", "ID-SU": "Sumatera Utara", "ID-SB": "Sumatera Barat", "ID-RI": "Riau", "ID-JA": "Jambi",
  "ID-SS": "Sumatera Selatan", "ID-BE": "Bengkulu", "ID-LA": "Lampung", "ID-BB": "Kepulauan Bangka Belitung",
  "ID-KR": "Kepulauan Riau", "ID-JK": "DKI Jakarta", "ID-JB": "Jawa Barat", "ID-JT": "Jawa Tengah", "ID-YO": "DI Yogyakarta",
  "ID-JI": "Jawa Timur", "ID-BT": "Banten", "ID-BA": "Bali", "ID-NB": "Nusa Tenggara Barat", "ID-NT": "Nusa Tenggara Timur",
  "ID-KB": "Kalimantan Barat", "ID-KT": "Kalimantan Tengah", "ID-KS": "Kalimantan Selatan", "ID-KI": "Kalimantan Timur",
  "ID-KU": "Kalimantan Utara", "ID-SA": "Sulawesi Utara", "ID-ST": "Sulawesi Tengah", "ID-SN": "Sulawesi Selatan",
  "ID-SG": "Sulawesi Tenggara", "ID-GO": "Gorontalo", "ID-SR": "Sulawesi Barat", "ID-MA": "Maluku", "ID-MU": "Maluku Utara",
  "ID-PA": "Papua", "ID-PB": "Papua Barat", "ID-PS": "Papua Selatan", "ID-PT": "Papua Tengah", "ID-PE": "Papua Pegunungan", "ID-PD": "Papua Barat Daya",
};
export function cocokProvinsiIso(iso: string | null | undefined, regions: Region[]): Region | null {
  const nama = iso ? ISO_PROV[iso.toUpperCase()] : undefined;
  return nama ? regions.find((r) => r.provinsi === nama) ?? null : null;
}
