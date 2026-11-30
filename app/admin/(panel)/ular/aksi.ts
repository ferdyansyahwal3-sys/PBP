"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { repo } from "@/lib/repo";
import { ularSchema } from "@/lib/validasi";

export type HasilForm = { ok: true; id: string; slug: string } | { ok: false; error: string; errors?: Record<string, string> };

export async function simpanUlarAksi(masuk: unknown): Promise<HasilForm> {
  await requireAdmin();
  const p = ularSchema.safeParse(masuk);
  if (!p.success) {
    const errors: Record<string, string> = {};
    for (const i of p.error.issues) errors[String(i.path[0] ?? "umum")] ??= i.message;
    return { ok: false, error: "Periksa kolom yang ditandai", errors };
  }
  const h = await repo.simpanUlar(p.data);
  if (!h.ok) return { ok: false, error: h.error, errors: h.field ? { [h.field]: h.error } : undefined };
  revalidatePath("/", "layout");
  return h;
}

export async function setTampilAksi(id: string, tampil: boolean) {
  await requireAdmin();
  await repo.setTampil(id, tampil);
  revalidatePath("/", "layout");
}
export async function setStatusDasarAksi(id: string, status: "tersedia" | "po") {
  await requireAdmin();
  const h = await repo.setStatusDasar(id, status);
  revalidatePath("/", "layout");
  return h;
}
export async function hapusUlarAksi(id: string) {
  await requireAdmin();
  const h = await repo.hapusUlar(id);
  revalidatePath("/", "layout");
  return h;
}
export async function duplikatUlarAksi(id: string) {
  await requireAdmin();
  const h = await repo.duplikatUlar(id);
  revalidatePath("/", "layout");
  return h;
}
