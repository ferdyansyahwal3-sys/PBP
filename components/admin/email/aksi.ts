"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { kirimNota } from "@/lib/email/nota-order";

export async function kirimUlangNotaAksi(orderId: string) {
  await requireAdmin();
  const h = await kirimNota(orderId);
  revalidatePath(`/admin/transaksi/${orderId}`);
  return h;
}
