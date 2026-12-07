"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import * as gen from "@/lib/repo/gen-admin";
import * as konten from "@/lib/repo/konten-admin";

export type HasilKonten = { ok: true } | { ok: false; error: string };

const teks = (maks: number, apa: string) => z.string().trim().min(1, `Isi ${apa}`).max(maks, `${apa} terlalu panjang (maks ${maks} huruf)`);
const bebas = (maks: number) => z.string().max(maks, `Teks terlalu panjang (maks ${maks} huruf)`);
const opsional = (maks: number) => z.string().trim().max(maks, `Teks terlalu panjang (maks ${maks} huruf)`).nullable().transform((v) => v || null);
const gambar = z.string().max(500).regex(/^(\/(?!\/)|https:\/\/)/, "Alamat gambar tidak valid").nullable();
const id = z.string().min(1).max(60);

const Beranda = z.object({
  eyebrow: teks(60, "teks kecil"), judul_awal: bebas(60), judul_miring: bebas(60), judul_akhir: bebas(60), deskripsi: teks(300, "deskripsi"),
  cara_judul_awal: bebas(60), cara_judul_miring: bebas(60), cara_judul_akhir: bebas(60), cara_deskripsi: teks(300, "deskripsi cara beli"),
  langkah: z.array(z.object({ judul: teks(60, "judul langkah"), isi: teks(200, "isi langkah") })).length(3),
});
const Bab = z.array(z.object({ id, judul: teks(100, "judul bab"), isi: bebas(8000), gambar_url: gambar, gambar_alt: opsional(150) })).max(40);
const Faqs = z.array(z.object({ id, pertanyaan: teks(200, "pertanyaan"), jawaban: teks(2000, "jawaban"), kategori: opsional(40), tampil_beranda: z.boolean() })).max(100);
const Testimoni = z
  .array(
    z.object({ id, jenis: z.enum(["teks", "screenshot", "foto"]), nama: teks(60, "nama"), kota: opsional(60), isi: opsional(600), foto_url: gambar, tampil: z.boolean() })
      .refine((t) => (t.jenis === "teks" ? !!t.isi : !!t.foto_url), { message: "Testimoni teks perlu isi; screenshot dan foto perlu gambar" }),
  )
  .max(100);
const Gen = z.object({
  nama: teks(60, "nama gen"), tipe: z.enum(["recessive", "dominant", "codominant", "incomplete-dominant", "tidak diketahui", "other"]),
  kompleks: opsional(60), superNama: opsional(120), lethal: z.boolean().nullable(), risiko: opsional(600), sumber: z.array(bebas(500)).max(20),
});
const Aturan = z.object({ a: teks(60, "gen pertama"), b: teks(60, "gen kedua"), nama: opsional(120), tingkat: z.enum(["letal", "berat", "sedang"]).nullable(), efek: opsional(600), catatan: opsional(600) });
const Pasangan = z.object({ a: z.string().max(60), b: z.string().max(60) });

async function jalan<S extends z.ZodType>(skema: S, data: unknown, f: (v: z.output<S>) => Promise<HasilKonten | void>): Promise<HasilKonten> {
  await requireAdmin();
  const p = skema.safeParse(data);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  try {
    const h = await f(p.data);
    if (h && !h.ok) return h;
  } catch (e) {
    console.error("konten:", (e as Error).message);
    return { ok: false, error: "Gagal menyimpan. Coba lagi." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function simpanBerandaAksi(d: unknown) { return jalan(Beranda, d, konten.simpanBeranda); }
export async function simpanPerawatanAksi(d: unknown) { return jalan(Bab, d, konten.simpanPerawatan); }
export async function simpanFaqAksi(d: unknown) { return jalan(Faqs, d, konten.simpanFaqs); }
export async function simpanTestimoniAksi(d: unknown) { return jalan(Testimoni, d, konten.simpanTestimoni); }
export async function simpanGenAksi(d: unknown, namaLama: string | null) { return jalan(Gen, d, (v) => gen.simpanGen(v, namaLama)); }
export async function hapusGenAksi(nama: string) { return jalan(z.string().max(60), nama, gen.hapusGen); }
export async function simpanAturanAksi(d: unknown, lama: { a: string; b: string } | null) { return jalan(Aturan, d, (v) => gen.simpanAturan(v, lama)); }
export async function hapusAturanAksi(p: unknown) { return jalan(Pasangan, p, gen.hapusAturan); }
