"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { PULAU } from "@/lib/hitung/pulau";
import { repoPengaturan } from "@/lib/repo/pengaturan";

/** Aksi tab Pembayaran (rekening) dan Ongkir (per pulau). Revisi 1 D2 (S2, S5). */
type Hasil = { ok: true } | { ok: false; error: string };
const segarkan = () => { revalidatePath("/admin", "layout"); revalidatePath("/", "layout"); };
const galat = (p: z.ZodError): Hasil => ({ ok: false, error: p.issues[0]?.message ?? "Periksa isian" });

// Jumlah rekening tidak dibatasi (S5); batas 200 hanya pagar teknis.
const Rekening = z.array(z.object({
  bank: z.string().trim().min(2, "Isi nama bank").max(40),
  no: z.string().trim().regex(/^[0-9\s-]{5,30}$/, "Nomor rekening hanya angka"),
  atas_nama: z.string().trim().min(2, "Isi atas nama").max(60),
})).max(200);

export async function simpanRekeningAksi(masuk: unknown): Promise<Hasil> {
  await requireAdmin();
  const p = Rekening.safeParse(masuk);
  if (!p.success) return galat(p.error);
  await repoPengaturan.simpan({ rekening_list: p.data.map((r) => ({ ...r, no: r.no.replace(/[\s-]/g, "") })) });
  segarkan();
  return { ok: true };
}

const Ongkir = z.object({
  tarif: z.array(z.object({
    kunci: z.enum(PULAU.map((x) => x.kunci) as [string, ...string[]]),
    tarif_per_kg: z.number().int().min(0).max(5_000_000),
  })).max(PULAU.length),
});
export async function simpanOngkirAksi(masuk: unknown): Promise<Hasil> {
  await requireAdmin();
  const p = Ongkir.safeParse(masuk);
  if (!p.success) return galat(p.error);
  await repoPengaturan.simpan({ ongkir_mode: "pulau" });
  await repoPengaturan.simpanTarif(p.data.tarif.map((t) => ({ jenis: "pulau" as const, ...t })));
  segarkan();
  return { ok: true };
}
