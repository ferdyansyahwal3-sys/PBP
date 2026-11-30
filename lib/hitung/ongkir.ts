import type { Region, Tarif } from "./types";

/** PRD §5.3: ongkir = ceil(berat_gram / 1000) × tarif_wilayah, minimal 1 kg. Tarif sudah termasuk packing. */
export function kgDibulatkan(beratGram: number): number {
  return Math.max(1, Math.ceil(beratGram / 1000));
}

export function hitungOngkir(beratGram: number, tarifPerKg: number): number {
  return kgDibulatkan(beratGram) * tarifPerKg;
}

/** Kunci tarif untuk satu provinsi: nama provinsi (mode provinsi) atau jawa/luar_jawa (mode kelompok). */
export function kunciTarif(mode: "provinsi" | "kelompok", region: Pick<Region, "provinsi" | "pulau">): string {
  return mode === "provinsi" ? region.provinsi : region.pulau;
}

/** null = tarif belum diisi admin → "Tanyakan ongkir via WA", order tidak bisa dilanjutkan. */
export function cariTarif(tarif: Tarif[], mode: "provinsi" | "kelompok", region: Pick<Region, "provinsi" | "pulau">): number | null {
  const kunci = kunciTarif(mode, region);
  const t = tarif.find((x) => x.jenis === mode && x.kunci === kunci);
  return t ? t.tarif_per_kg : null;
}
