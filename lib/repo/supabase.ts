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
 * Implementasi Supabase. Diuji end-to-end terhadap project nyata (kelompok H, 2026-11-30): login admin,
 * tambah ular + upload, katalog, sembunyikan, hapus. Interface Repo sama dengan mock.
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

/** Nama berkas di bucket `media` dari URL publik Supabase (url lain, mis. foto demo, diabaikan). */
function namaDiBucket(url: string): string | null {
  const i = url.indexOf("/storage/v1/object/public/media/");
  return i < 0 ? null : decodeURIComponent(url.slice(i + "/storage/v1/object/public/media/".length).split("?")[0]);
}
async function hapusBerkas(db: Awaited<ReturnType<typeof klienAdmin>>, urls: string[]) {
  const nama = urls.map(namaDiBucket).filter((n): n is string => !!n);
  if (nama.length) await db.storage.from("media").remove(nama);
}

type Db = Awaited<ReturnType<typeof klienAdmin>>;
const fotoInduk = (u: Partial<Pick<Snake, "parent_betina" | "parent_jantan">> | null) =>
  [u?.parent_betina, ...(u?.parent_jantan ?? [])].map((i) => i?.foto_url).filter((x): x is string => !!x);

/** Foto parent yang sudah tidak dipakai ular mana pun (salinan ular berbagi foto parent) dihapus dari Storage. */
async function hapusFotoIndukYatim(db: Db, urls: string[]) {
  if (!urls.length) return;
  const { data } = await db.from("snakes").select("parent_betina,parent_jantan");
  const dipakai = new Set((data ?? []).flatMap((u) => fotoInduk(u as Snake)));
  await hapusBerkas(db, urls.filter((u) => !dipakai.has(u)));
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
    const ambil = async () => {
      const { data: ular } = await db.from("snakes_public").select("*").order("dibuat_pada", { ascending: false });
      const ids = (ular ?? []).map((u) => u.id);
      const { data: media } = ids.length ? await db.from("snake_media").select("*").in("snake_id", ids) : { data: [] };
      return { ular: ular ?? [], media: (media ?? []) as Media[] };
    };
    const [{ ular, media }, tx] = await Promise.all([ambil(), ambilTransaksiAktif()]); // paralel, bukan antre
    return publikDari(ular, media, tx);
  },
  async getUlarPublik(slug) {
    const db = publik();
    const ambil = async () => {
      const { data: u } = await db.from("snakes_public").select("*").eq("slug", slug).maybeSingle();
      if (!u) return null;
      const { data: media } = await db.from("snake_media").select("*").eq("snake_id", u.id);
      return { u, media: (media ?? []) as Media[] };
    };
    const [hasil, tx] = await Promise.all([ambil(), ambilTransaksiAktif()]);
    return hasil ? publikDari([hasil.u], hasil.media, tx)[0] : null;
  },

  async listUlarAdmin() {
    const db = await klienAdmin();
    const [{ data: ular }, { data: media }, tx] = await Promise.all([
      db.from("snakes").select("*").order("dibuat_pada", { ascending: false }),
      db.from("snake_media").select("*"),
      ambilTransaksiAktif(),
    ]);
    return ((ular ?? []) as Snake[]).map((u) => dengan(u, (media ?? []) as Media[], tx));
  },
  async getUlarAdmin(id) {
    const db = await klienAdmin();
    const [{ data: u }, { data: media }, tx] = await Promise.all([
      db.from("snakes").select("*").eq("id", id).maybeSingle(),
      db.from("snake_media").select("*").eq("snake_id", id),
      ambilTransaksiAktif(),
    ]);
    return u ? dengan(u as Snake, (media ?? []) as Media[], tx) : null;
  },
  async simpanUlar(input: UlarInput): Promise<HasilSimpan> {
    const db = await klienAdmin();
    const slug = slugify(input.slug || input.nama);
    const { media, id: idLama, ...kolom } = input;
    if (input.unggulan_urutan)
      await db.from("snakes").update({ unggulan_urutan: null }).eq("unggulan_urutan", input.unggulan_urutan).neq("id", idLama ?? "00000000-0000-0000-0000-000000000000");
    const { data: indukLama } = idLama ? await db.from("snakes").select("parent_betina,parent_jantan").eq("id", idLama).maybeSingle() : { data: null };
    const q = idLama
      ? db.from("snakes").update({ ...kolom, slug }).eq("id", idLama).select("id").single()
      : db.from("snakes").insert({ ...kolom, slug }).select("id").single();
    const { data, error } = await q;
    if (error || !data) {
      if (error?.code === "23505") return { ok: false, error: "Slug sudah dipakai ular lain", field: "slug" };
      return { ok: false, error: error?.message ?? "Gagal menyimpan" };
    }
    const { data: lama } = await db.from("snake_media").select("url,poster_url").eq("snake_id", data.id);
    await db.from("snake_media").delete().eq("snake_id", data.id);
    // berkas yang dibuang dari daftar media ikut dihapus dari Storage (supaya tidak menumpuk)
    const dipakai = new Set(media.flatMap((m) => [m.url, m.poster_url].filter(Boolean) as string[]));
    await hapusBerkas(db, (lama ?? []).flatMap((m) => [m.url, m.poster_url].filter(Boolean) as string[]).filter((u) => !dipakai.has(u)));
    await hapusFotoIndukYatim(db, fotoInduk(indukLama as Snake | null));
    if (media.length)
      await db.from("snake_media").insert(media.map((m, i) => ({ snake_id: data.id, tipe: m.tipe, url: m.url, poster_url: m.poster_url, urutan: i })));
    return { ok: true, id: data.id, slug };
  },
  async setTampil(id, tampil) {
    await (await klienAdmin()).from("snakes").update({ tampil }).eq("id", id);
  },
  async setStatusDasar(id, status) {
    const { error } = await (await klienAdmin()).from("snakes").update({ status_dasar: status }).eq("id", id);
    return error ? { ok: false, error: error.code === "23514" ? "Isi tanggal estimasi PO di form ular dulu" : error.message } : { ok: true };
  },
  async hapusUlar(id) {
    // orders.snake_id tidak cascade → ular yang punya transaksi gagal dihapus (hanya bisa disembunyikan)
    const db = await klienAdmin();
    const { data: lama } = await db.from("snake_media").select("url,poster_url").eq("snake_id", id);
    const { data: induk } = await db.from("snakes").select("parent_betina,parent_jantan").eq("id", id).maybeSingle();
    const { error } = await db.from("snakes").delete().eq("id", id);
    if (!error) {
      await hapusBerkas(db, (lama ?? []).flatMap((m) => [m.url, m.poster_url].filter(Boolean) as string[]));
      await hapusFotoIndukYatim(db, fotoInduk(induk as Snake | null));
    }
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
