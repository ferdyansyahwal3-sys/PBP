import "server-only";
import { adaSupabase } from "@/lib/repo";
import { repoAi } from "@/lib/repo/ai";
import { adaKeyGemini, panggilGemini, PESAN_AI } from "./gemini";
import { hashMorph, normalisasiMorph } from "./morph-hash";
import { bangunPrompt } from "./prompt";

export type HasilAnalisis =
  | { ok: true; teks: string; dariCache: boolean; demo: boolean }
  | { ok: false; kode: "input" | "tanpa_key" | "kuota" | "gagal"; pesan: string };

/** Teks tiruan untuk mode mock tanpa API key. Jelas ditandai demo, tidak pernah disimpan ke cache. */
function teksDemo(morph: string): string {
  return `[CONTOH DEMO, bukan hasil AI] Morph "${morph}": ini hanya teks pengganti supaya alur tombol Analisis AI bisa dicoba tanpa API key. Penjelasan sungguhan (ciri visual, sifat gen, catatan perawatan, kelangkaan) akan muncul di sini setelah GEMINI_API_KEY diisi di server. Ganti atau hapus teks ini sebelum disimpan.`;
}

/**
 * Alur PRD §5.7: cache per morph → bila tidak ada (atau "buat ulang") panggil Gemini → simpan cache.
 * Hanya dipanggil dari route yang sudah mengecek sesi admin.
 */
export async function analisisMorph(morphMentah: string, buatUlang: boolean): Promise<HasilAnalisis> {
  const morph = morphMentah.replace(/\s+/g, " ").trim().slice(0, 120);
  if (!normalisasiMorph(morph)) return { ok: false, kode: "input", pesan: "Isi nama morph dulu sebelum memakai Analisis AI." };
  const hash = hashMorph(morph);

  if (!buatUlang) {
    const c = await repoAi.ambil(hash).catch(() => null);
    if (c) {
      await repoAi.tandaiPakai(hash).catch(() => {});
      return { ok: true, teks: c.hasil, dariCache: true, demo: false };
    }
  }

  // Mock tanpa key: tiruan bertanda demo. Dengan Supabase tanpa key: pesan ramah (jangan pernah menyajikan teks palsu sebagai asli).
  if (!adaKeyGemini() && !adaSupabase) return { ok: true, teks: teksDemo(morph), dariCache: false, demo: true };
  if (!adaKeyGemini()) return { ok: false, kode: "tanpa_key", pesan: PESAN_AI.tanpa_key };

  const h = await panggilGemini(bangunPrompt(morph));
  if (!h.ok) return { ok: false, kode: h.kode, pesan: h.pesan };
  await repoAi.simpan(hash, h.teks).catch(() => {}); // gagal simpan cache tidak boleh menggagalkan hasil
  return { ok: true, teks: h.teks, dariCache: false, demo: false };
}
