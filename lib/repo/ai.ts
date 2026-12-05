import "server-only";
import { bacaJson, tulisJson } from "./mock-store";
import { adaSupabase } from "./index";
import { klienAdmin } from "./supabase";

/** Cache Analisis AI per morph (tabel `ai_cache`, PRD §6). Mock: .data/mock-ai.json. Supabase: sesi admin (RLS `admin_semua`). */
export interface RepoAi {
  ambil(hash: string): Promise<{ hasil: string } | null>;
  simpan(hash: string, hasil: string): Promise<void>;
  /** naikkan jumlah_pakai saat cache dipakai lagi */
  tandaiPakai(hash: string): Promise<void>;
}

interface Baris { hasil: string; dibuat_pada: string; jumlah_pakai: number }
type Toko = Record<string, Baris>;
const baca = () => bacaJson<Toko>("ai", () => ({}));

const mock: RepoAi = {
  async ambil(hash) {
    const b = (await baca())[hash];
    return b ? { hasil: b.hasil } : null;
  },
  async simpan(hash, hasil) {
    const s = await baca();
    s[hash] = { hasil, dibuat_pada: new Date().toISOString(), jumlah_pakai: 1 };
    await tulisJson("ai", s);
  },
  async tandaiPakai(hash) {
    const s = await baca();
    if (!s[hash]) return;
    s[hash].jumlah_pakai += 1;
    await tulisJson("ai", s);
  },
};

const supa: RepoAi = {
  async ambil(hash) {
    const { data } = await (await klienAdmin()).from("ai_cache").select("hasil").eq("morph_hash", hash).maybeSingle();
    return data ? { hasil: (data as { hasil: string }).hasil } : null;
  },
  async simpan(hash, hasil) {
    // "Buat ulang" menimpa isi cache dan mengembalikan hitungan ke 1.
    const { error } = await (await klienAdmin())
      .from("ai_cache")
      .upsert({ morph_hash: hash, hasil, dibuat_pada: new Date().toISOString(), jumlah_pakai: 1 });
    if (error) throw new Error(error.message);
  },
  async tandaiPakai(hash) {
    const db = await klienAdmin();
    const { data } = await db.from("ai_cache").select("jumlah_pakai").eq("morph_hash", hash).maybeSingle();
    if (data) await db.from("ai_cache").update({ jumlah_pakai: (data as { jumlah_pakai: number }).jumlah_pakai + 1 }).eq("morph_hash", hash);
  },
};

export const repoAi: RepoAi = adaSupabase ? supa : mock;
