import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { opsiCookie } from "../akun-cookie";
import { jadiProfil, type Profil } from "./akun-types";

/**
 * Bukti "browser ini yang membuat pesanan": cookie httpOnly bertanda tangan berisi kode pesanan + data isian.
 * Hanya pemegang cookie ini yang bisa menempelkan pesanan ke akunnya. Tahu kode/link lacak saja TIDAK cukup,
 * karena menempelkan pesanan membuka data pribadi yang di halaman lacak disamarkan.
 */
const COOKIE = "pbp_pesanan";
const DURASI = 60 * 60 * 24 * 60;
const MAKS = 5;
export interface Klaim { kode: string[]; profil: Profil }

const rahasia = () => process.env.SESSION_SECRET || process.env.MOCK_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const tanda = (v: string) => createHmac("sha256", rahasia()).update(`klaim:${v}`).digest("base64url");

export async function bacaKlaim(): Promise<Klaim | null> {
  if (!rahasia()) return null;
  const [isi, sig] = (await cookies()).get(COOKIE)?.value?.split(".") ?? [];
  if (!isi || !sig) return null;
  const a = Buffer.from(sig), b = Buffer.from(tanda(isi));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const j = JSON.parse(Buffer.from(isi, "base64url").toString()) as { k?: unknown; p?: Record<string, unknown> };
    const kode = Array.isArray(j.k) ? j.k.filter((x): x is string => typeof x === "string").slice(-MAKS) : [];
    return kode.length ? { kode, profil: jadiProfil(j.p ?? {}) } : null;
  } catch { return null; }
}

export async function tambahKlaim(kode: string, profil: Profil): Promise<void> {
  if (!rahasia()) return;
  const lama = (await bacaKlaim())?.kode ?? [];
  const isi = Buffer.from(JSON.stringify({ k: [...lama.filter((x) => x !== kode), kode].slice(-MAKS), p: profil })).toString("base64url");
  (await cookies()).set(COOKIE, `${isi}.${tanda(isi)}`, opsiCookie(DURASI));
}

export async function hapusKlaim(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
