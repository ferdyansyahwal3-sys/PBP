import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { COOKIE_PEMBELI_SUPABASE } from "../akun-cookie";
import type { Order } from "../hitung/types";
import { klienServis } from "./supabase-servis";
import { jadiProfil, type HasilAkun, type Pembeli, type PenyimpanAkun } from "./akun-types";

/**
 * Akun pembeli lewat Supabase Auth. BELUM diuji pada project nyata (menunggu migrasi 0100 + kunci Google).
 * Sesi pembeli memakai nama cookie sendiri supaya tidak menimpa sesi admin di browser yang sama.
 * Data (tabel pembeli, orders) dibaca/ditulis server dengan service_role, selalu disaring dengan id hasil getUser().
 */
export async function klienPembeli() {
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookieOptions: { name: COOKIE_PEMBELI_SUPABASE },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch { /* dari Server Component: proxy.ts yang menyegarkan */ }
      },
    },
  });
}

function jadiPembeli(u: User): Pembeli {
  const m = u.user_metadata ?? {};
  return { id: u.id, email: u.email ?? "", nama: String(m.nama ?? m.full_name ?? m.name ?? "") };
}
const gagal = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

export const akunSupabase: PenyimpanAkun & { urlGoogle(balik: string): Promise<string | null>; tukarKode(kode: string): Promise<HasilAkun> } = {
  async sesi() {
    const jar = await cookies();
    if (!jar.getAll().some((c) => c.name.startsWith(COOKIE_PEMBELI_SUPABASE))) return null;
    const { data } = await (await klienPembeli()).auth.getUser();
    return data.user ? jadiPembeli(data.user) : null;
  },
  async daftar({ nama, email, password }) {
    const { data, error } = await (await klienPembeli()).auth.signUp({ email, password, options: { data: { nama }, emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100"}/akun/oauth` } });
    if (error) {
      if (/already registered/i.test(error.message)) return { ok: false, terdaftar: true, error: "Email ini sudah terdaftar." };
      return { ok: false, error: "Pendaftaran gagal. Coba lagi sebentar lagi." };
    }
    if (!data.session || !data.user) return { ok: false, konfirmasi: true, error: "Cek email kamu, klik link konfirmasinya, lalu kembali ke sini." };
    return { ok: true, pembeli: jadiPembeli(data.user), baru: true };
  },
  async masuk(email, password) {
    const { data, error } = await (await klienPembeli()).auth.signInWithPassword({ email, password });
    if (error || !data.user) return { ok: false, error: "Email atau password salah" };
    return { ok: true, pembeli: jadiPembeli(data.user), baru: false };
  },
  async urlGoogle(balik) {
    const { data, error } = await (await klienPembeli()).auth.signInWithOAuth({ provider: "google", options: { redirectTo: balik, skipBrowserRedirect: true } });
    return error ? null : data.url;
  },
  async tukarKode(kode) {
    const { data, error } = await (await klienPembeli()).auth.exchangeCodeForSession(kode);
    if (error || !data.user) return { ok: false, error: "Masuk lewat Google gagal. Coba lagi." };
    // akun dianggap baru bila belum punya baris di tabel pembeli
    const { data: ada } = await klienServis().from("pembeli").select("user_id").eq("user_id", data.user.id).maybeSingle();
    return { ok: true, pembeli: jadiPembeli(data.user), baru: !ada };
  },
  async keluar() { await (await klienPembeli()).auth.signOut({ scope: "local" }); },
  async profil(id) {
    const { data, error } = await klienServis().from("pembeli").select("*").eq("user_id", id).maybeSingle();
    gagal(error);
    return data ? jadiProfil(data) : null;
  },
  async simpanProfil(id, p) {
    const { error } = await klienServis().from("pembeli").upsert({ user_id: id, ...p, diubah_pada: new Date().toISOString() });
    gagal(error);
  },
  async hubungkan(id, kode) {
    const { error } = await klienServis().from("orders").update({ akun_id: id }).eq("kode", kode).is("akun_id", null);
    gagal(error);
  },
  async pesananMilik(id) {
    const { data, error } = await klienServis().from("orders").select("*").eq("akun_id", id).order("dibuat_pada", { ascending: false });
    gagal(error);
    return (data ?? []) as Order[];
  },
};
