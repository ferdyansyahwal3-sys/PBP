"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { repoPengaturan } from "@/lib/repo/pengaturan";

type Hasil = { ok: true } | { ok: false; error: string };
const segarkan = () => { revalidatePath("/admin", "layout"); revalidatePath("/", "layout"); };
const galat = (p: z.ZodError): Hasil => ({ ok: false, error: p.issues[0]?.message ?? "Periksa isian" });

const Rekening = z.array(z.object({
  bank: z.string().trim().min(2, "Isi nama bank").max(40),
  no: z.string().trim().regex(/^[0-9\s-]{5,30}$/, "Nomor rekening hanya angka"),
  atas_nama: z.string().trim().min(2, "Isi atas nama").max(60),
})).max(10);

export async function simpanRekeningAksi(masuk: unknown): Promise<Hasil> {
  await requireAdmin();
  const p = Rekening.safeParse(masuk);
  if (!p.success) return galat(p.error);
  await repoPengaturan.simpan({ rekening_list: p.data.map((r) => ({ ...r, no: r.no.replace(/[\s-]/g, "") })) });
  segarkan();
  return { ok: true };
}

const Kontak = z.object({
  wa: z.string().trim().transform((v) => { const d = v.replace(/\D/g, ""); return d.startsWith("0") ? "62" + d.slice(1) : d; }).pipe(z.string().regex(/^628\d{8,11}$/, "Nomor WA tidak valid. Contoh: 0822 4183 4495")),
  pesan_wa_default: z.string().trim().min(5, "Isi pesan pembuka").max(300),
  instagram: z.string().trim().max(200).transform((v) => v || null),
  tiktok: z.string().trim().max(200).transform((v) => v || null),
});
export async function simpanKontakAksi(masuk: unknown): Promise<Hasil> {
  await requireAdmin();
  const p = Kontak.safeParse(masuk);
  if (!p.success) return galat(p.error);
  await repoPengaturan.simpan(p.data);
  segarkan();
  return { ok: true };
}

const Ongkir = z.object({
  mode: z.enum(["provinsi", "kelompok"]),
  tarif: z.array(z.object({ jenis: z.enum(["provinsi", "kelompok"]), kunci: z.string().min(1).max(60), tarif_per_kg: z.number().int().min(0).max(5_000_000) })).max(60),
});
export async function simpanOngkirAksi(masuk: unknown): Promise<Hasil> {
  await requireAdmin();
  const p = Ongkir.safeParse(masuk);
  if (!p.success) return galat(p.error);
  await repoPengaturan.simpan({ ongkir_mode: p.data.mode });
  await repoPengaturan.simpanTarif(p.data.tarif);
  segarkan();
  return { ok: true };
}
