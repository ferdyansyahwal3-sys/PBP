import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

/** Pembatas laju sederhana dalam memori (per proses). Cukup untuk toko kecil; ganti ke penyimpan bersama bila skala naik. */
const jendela = new Map<string, number[]>();

export function batasi(kunci: string, maks: number, detik: number): boolean {
  const sekarang = Date.now(), awal = sekarang - detik * 1000;
  const daftar = (jendela.get(kunci) ?? []).filter((t) => t > awal);
  if (daftar.length >= maks) { jendela.set(kunci, daftar); return false; }
  daftar.push(sekarang);
  jendela.set(kunci, daftar);
  if (jendela.size > 5000) for (const [k, v] of jendela) if (!v.some((t) => t > awal)) jendela.delete(k);
  return true;
}

/** IP klien dari header proxy (Vercel mengisi x-forwarded-for). */
export async function ipKlien(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "lokal").trim();
}

/** IP tidak disimpan mentah: hanya hash bergaram (untuk anti-iseng). */
export function hashIp(ip: string): string {
  const garam = process.env.IP_SALT ?? process.env.MOCK_SESSION_SECRET ?? "pbp";
  return createHash("sha256").update(`${garam}:${ip}`).digest("hex").slice(0, 32);
}
