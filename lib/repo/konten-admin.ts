import "server-only";
import beranda from "../seed/beranda.json";
import type { KontenBeranda } from "../types";
import { adaSupabase } from "./index-mode";
import { getPerawatan, simpananMock, type BabPerawatan, type Faq, type Simpanan, type Testimoni } from "./konten";
import { bacaJson, tulisJson } from "./mock-store";
import { klienAdmin } from "./supabase";

/** Sisi TULIS konten (kelompok K, PRD hal. 18). Pemanggil wajib sudah lolos requireAdmin. Urutan = posisi di daftar. */

function cek(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function ambilKontenAdmin() {
  if (!adaSupabase) {
    const [b, s] = await Promise.all([bacaJson<KontenBeranda>("beranda", () => beranda), simpananMock()]);
    const urut = <T extends { urutan: number }>(a: T[]) => [...a].sort((x, y) => x.urutan - y.urutan);
    return { beranda: b, perawatan: s.perawatan.bab, faqs: urut(s.faqs), testimoni: urut(s.testimoni) };
  }
  const db = await klienAdmin();
  const [b, p, f, t] = await Promise.all([
    db.from("content").select("isi").eq("kunci", "beranda").maybeSingle(),
    getPerawatan(),
    db.from("faqs").select("*").order("urutan"),
    db.from("testimonials").select("*").order("urutan"),
  ]);
  cek(b.error); cek(f.error); cek(t.error);
  return { beranda: (b.data?.isi as KontenBeranda) ?? beranda, perawatan: p.bab, faqs: f.data as Faq[], testimoni: t.data as Testimoni[] };
}

async function simpanContent(kunci: string, isi: unknown) {
  const db = await klienAdmin();
  cek((await db.from("content").upsert({ kunci, isi, diubah_pada: new Date().toISOString() })).error);
}

async function ubahMock(f: (s: Simpanan) => void) {
  const s = await simpananMock();
  f(s);
  await tulisJson("konten", s);
}

export async function simpanBeranda(k: KontenBeranda) {
  if (!adaSupabase) return tulisJson("beranda", k);
  await simpanContent("beranda", k);
}

export async function simpanPerawatan(bab: BabPerawatan[]) {
  if (!adaSupabase) return ubahMock((s) => { s.perawatan = { bab, diperbarui: new Date().toISOString() }; });
  await simpanContent("merawat", { bab });
}

/** Simpan seluruh daftar: baris yang tidak ada lagi di daftar dihapus. */
async function gantiTabel(tabel: "faqs" | "testimonials", baris: { id: string }[]) {
  const db = await klienAdmin();
  const lama = await db.from(tabel).select("id");
  cek(lama.error);
  if (baris.length) cek((await db.from(tabel).upsert(baris)).error);
  const buang = (lama.data ?? []).map((x) => x.id as string).filter((id) => !baris.some((b) => b.id === id));
  if (buang.length) cek((await db.from(tabel).delete().in("id", buang)).error);
}

export async function simpanFaqs(list: Omit<Faq, "urutan">[]) {
  const baris = list.map((f, i) => ({ ...f, urutan: i + 1 }));
  if (!adaSupabase) return ubahMock((s) => { s.faqs = baris; });
  await gantiTabel("faqs", baris);
}

export async function simpanTestimoni(list: Omit<Testimoni, "urutan">[]) {
  const baris = list.map((t, i) => ({ ...t, urutan: i + 1 }));
  if (!adaSupabase) return ubahMock((s) => { s.testimoni = baris; });
  await gantiTabel("testimonials", baris);
}
