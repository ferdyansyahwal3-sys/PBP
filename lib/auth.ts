import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adaSupabase } from "./repo";
import { klienAdmin } from "./repo/supabase";

/**
 * Auth admin.
 * - Supabase terisi → Supabase Auth (email + password, pendaftaran dimatikan di dashboard).
 * - Mock (dev) → satu akun dari env MOCK_ADMIN_EMAIL / MOCK_ADMIN_PASSWORD, sesi = cookie bertanda tangan HMAC.
 *   Tanpa env itu login mock mati (tidak ada password bawaan).
 */
const COOKIE = "pbp_admin";
const DURASI = 60 * 60 * 24 * 7;

function tanda(nilai: string): string {
  const secret = process.env.MOCK_SESSION_SECRET ?? "";
  return createHmac("sha256", secret).update(nilai).digest("base64url");
}
function samaAman(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function getAdmin(): Promise<{ email: string } | null> {
  if (adaSupabase) {
    const { data } = await (await klienAdmin()).auth.getUser();
    return data.user?.email ? { email: data.user.email } : null;
  }
  if (!process.env.MOCK_SESSION_SECRET) return null;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const [exp, sig] = v.split(".");
  if (!exp || !sig || !samaAman(sig, tanda(exp)) || Number(exp) < Date.now()) return null;
  return { email: process.env.MOCK_ADMIN_EMAIL ?? "admin" };
}

/** Dipakai di setiap halaman, aksi, dan route admin. */
export async function requireAdmin(): Promise<{ email: string }> {
  const a = await getAdmin();
  if (!a) redirect("/admin/masuk");
  return a;
}

export type HasilMasuk = { ok: true } | { ok: false; error: string };

export async function masuk(email: string, password: string): Promise<HasilMasuk> {
  const umum: HasilMasuk = { ok: false, error: "Email atau password salah" };
  if (adaSupabase) {
    const { error } = await (await klienAdmin()).auth.signInWithPassword({ email, password });
    return error ? umum : { ok: true };
  }
  const E = process.env.MOCK_ADMIN_EMAIL, P = process.env.MOCK_ADMIN_PASSWORD;
  if (!E || !P || !process.env.MOCK_SESSION_SECRET)
    return { ok: false, error: "Admin mock belum dikonfigurasi (lihat .env.example)" };
  await new Promise((r) => setTimeout(r, 400)); // memperlambat tebak password
  if (!(samaAman(email.trim().toLowerCase(), E.toLowerCase()) && samaAman(password, P))) return umum;
  const exp = String(Date.now() + DURASI * 1000);
  (await cookies()).set(COOKIE, `${exp}.${tanda(exp)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DURASI,
  });
  return { ok: true };
}

export async function keluar() {
  if (adaSupabase) await (await klienAdmin()).auth.signOut();
  else (await cookies()).delete(COOKIE);
}
