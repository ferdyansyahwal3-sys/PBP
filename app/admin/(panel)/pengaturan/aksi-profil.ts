"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { repoPengaturan } from "@/lib/repo/pengaturan";

const Profil = z.object({
  nama: z.string().trim().min(2, "Isi nama profil").max(60, "Nama paling panjang 60 huruf"),
  // Foto sudah dipotong 256×256 di browser; batas ini hanya pagar.
  foto: z.string().max(200_000, "Foto terlalu besar").regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/, "Foto tidak valid").nullable(),
});

export async function simpanProfilAksi(masuk: unknown): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin();
  const p = Profil.safeParse(masuk);
  if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? "Periksa isian" };
  try {
    await repoPengaturan.simpanProfil(p.data);
  } catch {
    return { ok: false, error: "Gagal menyimpan profil" };
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}
