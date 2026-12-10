import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";
import { adaSupabase } from "./repo";
import { klienAdmin } from "./repo/supabase";

/**
 * Auth admin.
 * - Supabase terisi → Supabase Auth. Pembeli juga punya akun di sana (Revisi 1 E), jadi "sudah login" TIDAK cukup:
 *   admin = pengguna yang tercatat di tabel admin_pengguna (migrasi 0100, fungsi adalah_admin).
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

/** cache: satu pengecekan per request, walau layout dan halaman sama-sama memanggil. */
export const getAdmin = cache(async (): Promise<{ email: string } | null> => {
  if (adaSupabase) {
    const db = await klienAdmin();
    const [{ data }, { data: admin }] = await Promise.all([db.auth.getUser(), db.rpc("adalah_admin")]);
    if (!data.user?.email) return null;
    return admin === true ? { email: data.user.email } : null; // gagal cek = bukan admin
  }
  if (!process.env.MOCK_SESSION_SECRET) return null;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const [exp, sig] = v.split(".");
  if (!exp || !sig || !samaAman(sig, tanda(exp)) || Number(exp) < Date.now()) return null;
  return { email: process.env.MOCK_ADMIN_EMAIL ?? "admin" };
});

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
    const db = await klienAdmin();
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) return umum;
    const { data: admin } = await db.rpc("adalah_admin");
    if (admin === true) return { ok: true };
    await db.auth.signOut({ scope: "local" });
    return umum;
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
