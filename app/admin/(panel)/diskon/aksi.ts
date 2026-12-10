"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { rapikanKode } from "@/lib/hitung/diskon";
import { repoDiskon, type HasilDiskon } from "@/lib/repo/diskon";

const tanggal = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Isi tanggalnya");
const Skema = z.object({
  kode: z.string().transform(rapikanKode).pipe(z.string().regex(/^[A-Z0-9]{3,20}$/, "Kode 3–20 huruf atau angka, tanpa simbol")),
  potongan: z.number().int("Isi potongan dalam rupiah").min(1000, "Potongan minimal Rp1.000").max(1_000_000_000, "Potongan terlalu besar"),
  mulai: tanggal,
  selesai: tanggal,
  kuota: z.number().int("Isi jumlah pemakaian").min(1, "Jumlah pemakaian minimal 1").max(100_000, "Maksimal 100.000"),
  aktif: z.boolean(),
}).refine((d) => d.selesai >= d.mulai, { message: "Tanggal selesai tidak boleh sebelum tanggal mulai", path: ["selesai"] });

export async function simpanDiskonAksi(id: string | null, isi: unknown): Promise<HasilDiskon> {
  await requireAdmin();
  const p = Skema.safeParse(isi);
  if (!p.success) return { ok: false, error: p.error.issues[0].message, field: String(p.error.issues[0].path[0] ?? "") };
  const h = await repoDiskon.simpan(id, p.data);
  if (h.ok) revalidatePath("/admin/diskon");
  return h;
}

export async function aktifDiskonAksi(id: string, aktif: boolean): Promise<void> {
  await requireAdmin();
  await repoDiskon.setAktif(String(id), aktif === true);
  revalidatePath("/admin/diskon");
}

export async function hapusDiskonAksi(id: string): Promise<void> {
  await requireAdmin();
  await repoDiskon.hapus(String(id));
  revalidatePath("/admin/diskon");
}
