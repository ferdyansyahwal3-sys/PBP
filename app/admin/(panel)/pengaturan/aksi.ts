"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { repoPengaturan } from "@/lib/repo/pengaturan";

type Hasil = { ok: true } | { ok: false; error: string };
const segarkan = () => { revalidatePath("/admin", "layout"); revalidatePath("/", "layout"); };
const galat = (p: z.ZodError): Hasil => ({ ok: false, error: p.issues[0]?.message ?? "Periksa isian" });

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
