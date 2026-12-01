import "server-only";

/** Hasil pemanggilan Gemini, atau alasan gagal yang sudah diterjemahkan ke kode kita. */
export type HasilGemini =
  | { ok: true; teks: string }
  | { ok: false; kode: "tanpa_key" | "kuota" | "gagal"; pesan: string };

export const PESAN_AI = {
  tanpa_key: "Fitur AI belum aktif: API key Gemini belum diisi di server. Deskripsi tetap bisa diisi manual.",
  kuota: "Kuota AI habis, coba lagi nanti. Deskripsi tetap bisa diisi manual.",
  gagal: "AI sedang bermasalah. Coba lagi sebentar, atau isi deskripsi manual.",
} as const;

// Model dan alamat dasar bisa diganti lewat env (bukan rahasia). GEMINI_BASE_URL dipakai uji dengan server palsu.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const BASE = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";
const BATAS_MS = 25_000;

/** Kunci hanya dibaca di server dan hanya dikirim sebagai header ke Google, tidak pernah ke browser atau log. */
export function adaKeyGemini(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export async function panggilGemini(prompt: string): Promise<HasilGemini> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return { ok: false, kode: "tanpa_key", pesan: PESAN_AI.tanpa_key };
  try {
    const res = await fetch(`${BASE}/models/${encodeURIComponent(MODEL)}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.6, maxOutputTokens: 1024 },
      }),
      signal: AbortSignal.timeout(BATAS_MS),
      cache: "no-store",
    });
    if (!res.ok) {
      // diagnosa tanpa membocorkan key: hanya status + alasan dari Google
      const e = (await res.clone().json().catch(() => null)) as { error?: { status?: string; message?: string; details?: { reason?: string }[] } } | null;
      console.warn(`[ai] Gemini ${MODEL} → HTTP ${res.status} ${e?.error?.status ?? ""} ${e?.error?.details?.[0]?.reason ?? ""} ${(e?.error?.message ?? "").slice(0, 160)}`.trim());
    }
    if (res.status === 429) return { ok: false, kode: "kuota", pesan: PESAN_AI.kuota };
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      // key salah/diblokir: dari sisi pengguna sama dengan "belum aktif"
      return { ok: false, kode: "tanpa_key", pesan: PESAN_AI.tanpa_key };
    }
    if (!res.ok) return { ok: false, kode: "gagal", pesan: PESAN_AI.gagal };
    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const teks = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
    if (!teks) return { ok: false, kode: "gagal", pesan: PESAN_AI.gagal };
    return { ok: true, teks };
  } catch {
    return { ok: false, kode: "gagal", pesan: PESAN_AI.gagal };
  }
}
