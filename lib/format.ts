const rp = new Intl.NumberFormat("id-ID");

/** Format penuh: Rp1.250.000 (dipakai di seluruh web). */
export function formatRupiah(n: number): string {
  return "Rp" + rp.format(Math.round(n));
}

/**
 * Format ringkas "Rp3,5 jt" — HANYA untuk kartu unggulan HP Konsep 4 (keputusan Ferdy 2026-11-30).
 * Kelipatan Rp100.000 dari 1 juta ke atas diringkas, selain itu format penuh.
 */
export function formatRupiahRingkas(n: number): string {
  if (n >= 1_000_000 && n % 100_000 === 0) {
    return "Rp" + String(n / 1_000_000).replace(".", ",") + " jt";
  }
  return formatRupiah(n);
}

export function formatBerat(g: number): string {
  return rp.format(g) + " g";
}

const tgl = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
const jam = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" });

/** "30 Nov 2026, 14.05 WIB" */
export function formatWaktu(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return `${tgl.format(d)}, ${jam.format(d).replace(":", ".")} WIB`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function linkWA(nomor: string, pesan: string): string {
  return `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
}

/** 6282241834495 → 0822-4183-4495 */
export function tampilNomorWA(nomor: string): string {
  const lokal = nomor.startsWith("62") ? "0" + nomor.slice(2) : nomor;
  return lokal.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");
}
