import { createHash } from "node:crypto";

/**
 * Kunci cache per morph (PRD §5.7): nama morph dinormalisasi (huruf kecil, tanpa aksen/tanda baca,
 * kata diurutkan) lalu di-hash. "Banana Clown" dan "clown  banana" jatuh ke cache yang sama.
 */
export function normalisasiMorph(morph: string): string {
  return morph
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .sort()
    .join(" ");
}

export function hashMorph(morph: string): string {
  return createHash("sha256").update(normalisasiMorph(morph)).digest("hex");
}
