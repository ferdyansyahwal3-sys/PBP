import type { Region, Tarif } from "./types";

/** PRD §5.3: ongkir = ceil(berat_gram / 1000) × tarif_wilayah, minimal 1 kg. Tarif sudah termasuk packing. */
export function kgDibulatkan(beratGram: number): number {
  return Math.max(1, Math.ceil(beratGram / 1000));
}

export function hitungOngkir(beratGram: number, tarifPerKg: number): number {
  return kgDibulatkan(beratGram) * tarifPerKg;
}

/** null = tarif pulau belum diisi admin → "Tanyakan ongkir via WA", order tidak bisa dilanjutkan. */
export function cariTarif(tarif: Tarif[], region: Pick<Region, "pulau">): number | null {
  const t = tarif.find((x) => x.jenis === "pulau" && x.kunci === region.pulau);
  return t ? t.tarif_per_kg : null;
}
