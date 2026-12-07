import type { Region, Tarif } from "./types";

/** PRD §5.3: ongkir = ceil(berat_gram / 1000) × tarif_wilayah, minimal 1 kg. Tarif sudah termasuk packing. */
export function kgDibulatkan(beratGram: number): number {
  return Math.max(1, Math.ceil(beratGram / 1000));
}

export function hitungOngkir(beratGram: number, tarifPerKg: number): number {
  return kgDibulatkan(beratGram) * tarifPerKg;
}

/** Kelompok pilihan kedua: Jawa dan Papua berdiri sendiri, sisanya Luar Pulau Jawa. */
const kelompokDariPulau = (pulau: string) => (pulau === "jawa" || pulau === "papua" ? pulau : "luar_jawa");

/** Cara hitung (per pulau atau 3 kelompok) dipilih admin. null = tarif wilayah belum diisi admin → "Tanyakan ongkir via WA", order tidak bisa dilanjutkan. */
export function cariTarif(tarif: Tarif[], region: Pick<Region, "pulau">, mode: Tarif["jenis"] = "pulau"): number | null {
  const jenis = mode === "kelompok" ? "kelompok" : "pulau";
  const kunci = jenis === "kelompok" ? kelompokDariPulau(region.pulau) : region.pulau;
  const t = tarif.find((x) => x.jenis === jenis && x.kunci === kunci);
  return t ? t.tarif_per_kg : null;
}
