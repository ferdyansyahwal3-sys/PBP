/** Data wilayah statis (public/wilayah, dibuat `node scripts/impor-wilayah.mjs`): dimuat dari browser, kab/kota satu berkas per kota. */
export type Kab = { k: string; n: string };
export type Prov = { k: string; n: string; kab: Kab[] };
export type Kel = { k: string; n: string };
export type Kec = { k: string; n: string; kel: Kel[] };

let indeks: Promise<Prov[]> | null = null;
export function muatIndeks(): Promise<Prov[]> {
  indeks ??= fetch("/wilayah/index.json").then((r) => { if (!r.ok) throw new Error("indeks"); return r.json() as Promise<Prov[]>; }).catch((e) => { indeks = null; throw e; });
  return indeks;
}

const cacheKab = new Map<string, Promise<Kec[]>>();
export function muatKab(kode: string): Promise<Kec[]> {
  if (!cacheKab.has(kode)) cacheKab.set(kode, fetch(`/wilayah/kab/${kode}.json`).then((r) => { if (!r.ok) throw new Error("kab"); return r.json() as Promise<Kec[]>; }).catch((e) => { cacheKab.delete(kode); throw e; }));
  return cacheKab.get(kode)!;
}

const ALIAS: Record<string, string> = { "DKI Jakarta": "Daerah Khusus Ibukota Jakarta", "DI Yogyakarta": "Daerah Istimewa Yogyakarta" };
export const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** Provinsi di aplikasi (tabel regions) → provinsi di dataset wilayah. */
export function cariProvinsi(data: Prov[], nama: string): Prov | undefined {
  const t = norm(ALIAS[nama] ?? nama);
  return data.find((p) => norm(p.n) === t);
}
