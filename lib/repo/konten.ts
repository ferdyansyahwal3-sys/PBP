import "server-only";
import { createClient } from "@supabase/supabase-js";
import { bacaJson } from "./mock-store";
import { adaSupabase } from "./index";
import seed from "./konten-seed.json";
import demo from "./konten-demo.json";

/**
 * Konten pembeli (kelompok C): sisi BACA untuk tabel `content` (kunci "merawat"), `faqs`, `testimonials`.
 * Mock = satu berkas `.data/mock-konten.json`; Supabase dipilih lewat `adaSupabase`.
 * Penulisan (editor admin) ada di konten-admin.ts.
 */

export type BabPerawatan = {
  id: string;
  judul: string;
  /** Teks sederhana: paragraf dipisah baris kosong, "- " untuk daftar, "## " untuk sub-judul, **tebal**, *miring*. */
  isi: string;
  gambar_url?: string | null;
  gambar_alt?: string | null;
};
export type Perawatan = { bab: BabPerawatan[]; diperbarui: string | null };

export type Faq = { id: string; pertanyaan: string; jawaban: string; kategori: string | null; tampil_beranda: boolean; urutan: number };

export type Testimoni = { id: string; nama: string; isi: string | null; foto_url: string | null; kota: string | null; urutan: number; tampil: boolean; jenis?: JenisTestimoni };
export type JenisTestimoni = "teks" | "screenshot" | "foto";

/** Maksimal FAQ ringkas di Beranda (PRD §4.2). */
export const MAKS_FAQ_BERANDA = 4;

export type Simpanan = { perawatan: Perawatan; faqs: Faq[]; testimoni: Testimoni[] };

function awal(): Simpanan {
  return {
    perawatan: seed.perawatan as Perawatan, // teks awal panduan umum; admin bisa mengubahnya lewat editor (kelompok F)
    faqs: seed.faqs.map((f, i) => ({ id: `faq-${i + 1}`, ...f, urutan: i + 1 })),
    testimoni: demo.testimoni as Testimoni[], // DEMO (konten-demo.json, hanya mode mock): HAPUS sebelum tayang
  };
}

const urut = <T extends { urutan: number }>(a: T[]) => [...a].sort((x, y) => x.urutan - y.urutan);

/* ——— mock ——— */
export async function simpananMock(): Promise<Simpanan> {
  const s = await bacaJson<Partial<Simpanan>>("konten", awal);
  const dasar = awal();
  // data mock lama masih menyimpan jawaban bawaan yang sudah berubah ("garansi hidup", DP PO tetap 50%); di Supabase: migrasi 0080 dan 0082
  const faqs = (s.faqs ?? dasar.faqs).map((f) => (["garansi hidup", "DP PO (bawaan 50% dari harga)"].some((x) => f.jawaban.includes(x)) ? { ...f, jawaban: dasar.faqs.find((d) => d.pertanyaan === f.pertanyaan)?.jawaban ?? f.jawaban } : f));
  return { perawatan: s.perawatan ?? dasar.perawatan, faqs, testimoni: s.testimoni ?? dasar.testimoni };
}

/* ——— supabase ——— */
function publik() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function rapikanPerawatan(isi: unknown, diubah: string | null): Perawatan {
  const bab = (isi as { bab?: unknown } | null)?.bab;
  if (!Array.isArray(bab)) return { bab: [], diperbarui: diubah };
  return {
    bab: bab
      .filter((b): b is Record<string, unknown> => !!b && typeof b === "object" && typeof (b as { judul?: unknown }).judul === "string")
      .map((b, i) => ({
        id: typeof b.id === "string" && b.id ? b.id : `bab-${i + 1}`,
        judul: String(b.judul),
        isi: typeof b.isi === "string" ? b.isi : "",
        gambar_url: typeof b.gambar_url === "string" ? b.gambar_url : null,
        gambar_alt: typeof b.gambar_alt === "string" ? b.gambar_alt : null,
      })),
    diperbarui: diubah,
  };
}

/* ——— API baca ——— */
export async function getPerawatan(): Promise<Perawatan> {
  if (!adaSupabase) return (await simpananMock()).perawatan;
  const { data } = await publik().from("content").select("isi,diubah_pada").eq("kunci", "merawat").maybeSingle();
  return rapikanPerawatan(data?.isi, (data?.diubah_pada as string | undefined) ?? null);
}

export async function getFaqs(): Promise<Faq[]> {
  if (!adaSupabase) return urut((await simpananMock()).faqs);
  const { data } = await publik().from("faqs").select("id,pertanyaan,jawaban,kategori,tampil_beranda,urutan").order("urutan");
  return (data as Faq[] | null) ?? [];
}

/** FAQ yang ditandai admin "tampil di beranda", maksimal 4. */
export async function getFaqBeranda(): Promise<Faq[]> {
  return (await getFaqs()).filter((f) => f.tampil_beranda).slice(0, MAKS_FAQ_BERANDA);
}

async function semuaTestimoni(): Promise<Testimoni[]> {
  if (!adaSupabase) return urut((await simpananMock()).testimoni).filter((t) => t.tampil);
  const { data } = await publik().from("testimonials").select("id,nama,isi,foto_url,kota,urutan,tampil,jenis").eq("tampil", true).order("urutan");
  return (data as Testimoni[] | null) ?? [];
}

/** Kartu testimoni geser: baris yang punya teks. */
export async function getTestimoni(): Promise<Testimoni[]> {
  return (await semuaTestimoni()).filter((t) => t.jenis !== "screenshot" && t.isi && t.isi.trim() !== "");
}

/** Galeri "sudah terkirim": baris yang punya foto (boleh tanpa teks). */
export async function getGaleriTerkirim(): Promise<Testimoni[]> {
  return (await semuaTestimoni()).filter((t) => t.jenis !== "screenshot" && !!t.foto_url);
}

/** Screenshot chat WA: kartu geser terpisah di Beranda. */
export async function getScreenshot(): Promise<Testimoni[]> {
  return (await semuaTestimoni()).filter((t) => t.jenis === "screenshot" && !!t.foto_url);
}
