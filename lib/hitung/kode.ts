/** Kode lacak & token tagihan (PRD §7). Tanpa huruf/angka mirip (0/O, 1/I/L). */
const ALFABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

function acak(n: number, alfabet: string): string {
  const b = new Uint8Array(n * 2);
  globalThis.crypto.getRandomValues(b);
  let s = "";
  // buang byte yang bias (tolak sampling) supaya distribusi merata
  const batas = 256 - (256 % alfabet.length);
  for (let i = 0; i < b.length && s.length < n; i++) if (b[i] < batas) s += alfabet[b[i] % alfabet.length];
  return s.length < n ? s + acak(n - s.length, alfabet) : s;
}

/** PBP-7K3QX9M2 (12 karakter, 8 acak = ±40 bit). */
export const buatKodeLacak = (): string => `PBP-${acak(8, ALFABET)}`;
/** 32 karakter acak (±160 bit). */
export const buatTokenTagihan = (): string => acak(32, ALFABET + ALFABET.toLowerCase().replace(/[ilo]/g, ""));

export function normalisasiKode(s: string): string {
  const x = s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return x.startsWith("PBP") ? `PBP-${x.slice(3)}` : x;
}
export const kodeValid = (s: string): boolean => /^PBP-[2-9A-HJKMNP-Z]{8}$/.test(s);

export function samarkanHP(hp: string): string {
  const d = hp.replace(/\D/g, "");
  return d.length < 8 ? "****" : `${d.slice(0, 4)}****${d.slice(-4)}`;
}

/** 08xx / +62xx / 62xx → 62xxxxxxxx; null bila tidak valid (9–13 digit setelah 62). */
export function normalisasiHP(hp: string): string | null {
  let d = hp.replace(/[\s\-().]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("0")) d = "62" + d.slice(1);
  return /^628\d{8,11}$/.test(d) ? d : null;
}
