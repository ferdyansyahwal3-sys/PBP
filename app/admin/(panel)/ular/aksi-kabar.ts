"use server";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { buatKabar, prosesAntrean } from "@/lib/kabar";

export async function kabariAksi(ids: string[]) {
  await requireAdmin();
  const h = await buatKabar(z.array(z.string().max(60)).min(1).max(500).parse(ids));
  if (h.ular) after(() => prosesAntrean());
  revalidatePath("/admin/ular");
  return h;
}

export async function lanjutkanKabarAksi(): Promise<number> {
  await requireAdmin();
  const n = await prosesAntrean();
  revalidatePath("/admin/ular");
  return n;
}
