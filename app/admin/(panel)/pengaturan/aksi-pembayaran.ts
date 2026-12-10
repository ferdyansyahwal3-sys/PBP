"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { KELOMPOK, PULAU } from "@/lib/hitung/pulau";
import { repoPengaturan } from "@/lib/repo/pengaturan";

/** Aksi tab Pembayaran (rekening) dan Ongkir (per pulau atau 3 kelompok). Revisi 1 D2 (S2, S5). */
type Hasil = { ok: true } | { ok: false; error: string };
const segarkan = () => { revalidatePath("/admin", "layout"); revalidatePath("/", "layout"); };
const galat = (p: z.ZodError): Hasil => ({ ok: false, error: p.issues[0]?.message ?? "Periksa isian" });

// Jumlah rekening tidak dibatasi (S5); batas 200 hanya pagar teknis.
const Rekening = z.array(z.object({
  bank: z.string().trim().min(2, "Isi nama bank").max(40),
  no: z.string().trim().regex(/^[0-9\s-]{5,30}$/, "Nomor rekening hanya angka"),
  atas_nama: z.string().trim().min(2, "Isi atas nama").max(60),
})).max(200);

// QRIS: hanya gambar yang diunggah ke penyimpanan toko sendiri (bucket media; mode mock: /uploads).
const gambarToko = (url: string) => {
  const dasar = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return dasar ? url.startsWith(`${dasar.replace(/\/$/, "")}/storage/v1/object/public/media/`) : url.startsWith("/uploads/");
};
const Qris = z.object({
  url: z.string().max(600).refine(gambarToko, "Gambar QRIS tidak valid, unggah ulang"),
  atas_nama: z.string().trim().max(60),
}).nullable();

export async function simpanRekeningAksi(masuk: unknown, qrisMasuk: unknown = null): Promise<Hasil> {
  await requireAdmin();
  const p = Rekening.safeParse(masuk);
  if (!p.success) return galat(p.error);
  const q = Qris.safeParse(qrisMasuk);
  if (!q.success) return galat(q.error);
  const qris = q.data ? [{ bank: "QRIS", no: "", atas_nama: q.data.atas_nama, qris: q.data.url }] : [];
  await repoPengaturan.simpan({ rekening_list: [...p.data.map((r) => ({ ...r, no: r.no.replace(/[\s-]/g, "") })), ...qris] });
  segarkan();
  return { ok: true };
}

const tarifPerKg = z.number().int().min(0).max(5_000_000);
const Ongkir = z.object({
  mode: z.enum(["pulau", "kelompok"]),
  tarif: z.array(z.discriminatedUnion("jenis", [
    z.object({ jenis: z.literal("pulau"), kunci: z.enum(PULAU.map((x) => x.kunci) as [string, ...string[]]), tarif_per_kg: tarifPerKg }),
    z.object({ jenis: z.literal("kelompok"), kunci: z.enum(KELOMPOK.map((x) => x.kunci) as [string, ...string[]]), tarif_per_kg: tarifPerKg }),
  ])).max(PULAU.length + KELOMPOK.length),
});
export async function simpanOngkirAksi(masuk: unknown): Promise<Hasil> {
  await requireAdmin();
  const p = Ongkir.safeParse(masuk);
  if (!p.success) return galat(p.error);
  // Tarif kedua cara disimpan, jadi pindah pilihan tidak menghapus isian cara yang lain.
  await repoPengaturan.simpanTarif(p.data.tarif);
  await repoPengaturan.simpan({ ongkir_mode: p.data.mode });
  segarkan();
  return { ok: true };
}
