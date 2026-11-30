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
