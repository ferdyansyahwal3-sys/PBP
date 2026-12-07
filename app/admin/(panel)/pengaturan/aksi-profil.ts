"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { repoPengaturan } from "@/lib/repo/pengaturan";

const Profil = z.object({
  nama: z.string().trim().min(2, "Isi nama toko").max(60, "Nama paling panjang 60 huruf"),
  pemilik: z.string().trim().max(60, "Nama pemilik paling panjang 60 huruf"),
  email: z.union([z.literal(""), z.string().trim().email("Email tidak valid").max(120)]),
  alamat: z.string().trim().max(300, "Alamat paling panjang 300 huruf"),
  tentang: z.string().trim().max(300, "Tentang toko paling panjang 300 huruf"),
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
