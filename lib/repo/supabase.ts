import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { hitungStatusUlar, type TransaksiAktif } from "../status";
import { ambilTransaksiAktif } from "./transaksi-aktif";
import { slugify } from "../format";
import berandaSeed from "../seed/beranda.json";
import type { KontenBeranda, Media, SettingsPublik, Snake, UlarAdmin, UlarInput, UlarPublik } from "../types";
import type { HasilSimpan, Repo } from "./types";

/**
 * Implementasi Supabase. BELUM DIUJI terhadap project nyata (belum ada project, 2026-11-30):
 * ditulis mengikuti skema di supabase/migrations dan interface Repo yang sama dengan mock.
 */
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/** Klien anon untuk data publik (patuh RLS, tanpa sesi). */
function publik() {
  return createClient(URL_, ANON, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Klien dengan sesi admin dari cookie (patuh RLS policy `admin_semua`). */
export async function klienAdmin() {
  const jar = await cookies();
  return createServerClient(URL_, ANON, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch { /* dari Server Component: abaikan */ }
      },
    },
  });
}

function dengan(u: Snake, media: Media[], tx: Map<string, TransaksiAktif[]>): UlarAdmin {
  return { ...u, media: media.filter((m) => m.snake_id === u.id).sort((a, b) => a.urutan - b.urutan), status: hitungStatusUlar(u, tx.get(u.id) ?? []) };
}

function publikDari(rows: Omit<Snake, "catatan_internal" | "modal" | "tampil">[], media: Media[], tx: Map<string, TransaksiAktif[]>): UlarPublik[] {
  return rows.map((r) => {
    const a = dengan({ ...r, tampil: true, catatan_internal: null, modal: null }, media, tx);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { catatan_internal, modal, tampil, ...p } = a;
    return p;
  });
}

export const supabaseRepo: Repo = {
  mode: "supabase",

  async getSettingsPublik(): Promise<SettingsPublik> {
    const { data } = await publik().from("settings_public").select("wa,pesan_wa_default,instagram,tiktok,tema_tampilan").maybeSingle();
    return (data as SettingsPublik) ?? { wa: "6282241834495", pesan_wa_default: "Halo Presiden Ball Phyton, saya mau tanya.", instagram: null, tiktok: null, tema_tampilan: "konsep3" };
  },
  async getKontenBeranda(): Promise<KontenBeranda> {
    const { data } = await publik().from("content").select("isi").eq("kunci", "beranda").maybeSingle();
    return (data?.isi as KontenBeranda) ?? berandaSeed;
  },
  async listUlarPublik() {
    const db = publik();
    const { data: ular } = await db.from("snakes_public").select("*").order("dibuat_pada", { ascending: false });
    const ids = (ular ?? []).map((u) => u.id);
    const { data: media } = ids.length ? await db.from("snake_media").select("*").in("snake_id", ids) : { data: [] };
    return publikDari(ular ?? [], (media ?? []) as Media[], await ambilTransaksiAktif());
  },
  async getUlarPublik(slug) {
    const db = publik();
    const { data: u } = await db.from("snakes_public").select("*").eq("slug", slug).maybeSingle();
    if (!u) return null;
    const { data: media } = await db.from("snake_media").select("*").eq("snake_id", u.id);
    return publikDari([u], (media ?? []) as Media[], await ambilTransaksiAktif())[0];
  },

  async listUlarAdmin() {
    const db = await klienAdmin();
    const { data: ular } = await db.from("snakes").select("*").order("dibuat_pada", { ascending: false });
    const { data: media } = await db.from("snake_media").select("*");
    const tx = await ambilTransaksiAktif();
    return ((ular ?? []) as Snake[]).map((u) => dengan(u, (media ?? []) as Media[], tx));
  },
  async getUlarAdmin(id) {
    const db = await klienAdmin();
    const { data: u } = await db.from("snakes").select("*").eq("id", id).maybeSingle();
    if (!u) return null;
    const { data: media } = await db.from("snake_media").select("*").eq("snake_id", id);
    return dengan(u as Snake, (media ?? []) as Media[], await ambilTransaksiAktif());
  },
  async simpanUlar(input: UlarInput): Promise<HasilSimpan> {
    const db = await klienAdmin();
    const slug = slugify(input.slug || input.nama);
    const { media, id: idLama, ...kolom } = input;
    if (input.unggulan_urutan)
      await db.from("snakes").update({ unggulan_urutan: null }).eq("unggulan_urutan", input.unggulan_urutan).neq("id", idLama ?? "00000000-0000-0000-0000-000000000000");
    const q = idLama
      ? db.from("snakes").update({ ...kolom, slug }).eq("id", idLama).select("id").single()
      : db.from("snakes").insert({ ...kolom, slug }).select("id").single();
    const { data, error } = await q;
    if (error || !data) {
      if (error?.code === "23505") return { ok: false, error: "Slug sudah dipakai ular lain", field: "slug" };
      return { ok: false, error: error?.message ?? "Gagal menyimpan" };
    }
    await db.from("snake_media").delete().eq("snake_id", data.id);
    if (media.length)
      await db.from("snake_media").insert(media.map((m, i) => ({ snake_id: data.id, tipe: m.tipe, url: m.url, poster_url: m.poster_url, urutan: i })));
    return { ok: true, id: data.id, slug };
  },
  async setTampil(id, tampil) {
    await (await klienAdmin()).from("snakes").update({ tampil }).eq("id", id);
  },
  async setStatusDasar(id, status) {
    const { error } = await (await klienAdmin()).from("snakes").update({ status_dasar: status }).eq("id", id);
    return error ? { ok: false, error: error.code === "23514" ? "Isi estimasi PO di form ular dulu" : error.message } : { ok: true };
  },
  async hapusUlar(id) {
    // orders.snake_id tidak cascade → ular yang punya transaksi gagal dihapus (hanya bisa disembunyikan)
    const { error } = await (await klienAdmin()).from("snakes").delete().eq("id", id);
    return error ? { ok: false, error: error.code === "23503" ? "Ular ini sudah punya transaksi. Sembunyikan saja." : error.message } : { ok: true };
  },
  async duplikatUlar(id): Promise<HasilSimpan> {
    const db = await klienAdmin();
    const { data: u } = await db.from("snakes").select("*").eq("id", id).maybeSingle();
    if (!u) return { ok: false, error: "Ular tidak ditemukan" };
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _i, dibuat_pada, ...sisa } = u as Snake;
    const slug = `${slugify(u.nama + " salinan")}-${Math.random().toString(36).slice(2, 6)}`;
    const { data, error } = await db.from("snakes").insert({ ...sisa, nama: `${u.nama} (salinan)`, slug, tampil: false, unggulan_urutan: null }).select("id").single();
    return error || !data ? { ok: false, error: error?.message ?? "Gagal menyalin" } : { ok: true, id: data.id, slug };
  },
};
