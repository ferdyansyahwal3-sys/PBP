"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { repoTransaksi } from "@/lib/repo/transaksi";
import type { Hasil } from "@/lib/repo/transaksi-types";

/** Semua aksi admin transaksi. Selalu cek sesi admin; setelah berubah, segarkan admin dan toko (status ular ikut berubah). */
async function jalan<T extends Hasil<object>>(f: () => Promise<T>): Promise<T> {
  await requireAdmin();
  const h = await f();
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return h;
}

export const accAksi = (paymentId: string) => jalan(() => repoTransaksi.acc(paymentId));
export const tolakAksi = (paymentId: string, alasan: string) => jalan(() => repoTransaksi.tolak(paymentId, alasan));
export const statusAksi = (id: string, aksi: "dikemas" | "selesai" | "batal" | "kembaliKatalog", catatan = "") => jalan(() => repoTransaksi.aksiStatus(id, aksi, catatan));
export const kirimAksi = (id: string, kurir: string, resi: string, ongkirAktual: number | null) => jalan(() => repoTransaksi.kirim(id, { kurir, resi, ongkirAktual }));
export const returAksi = (id: string, alasan: string, nominal: number | null) => jalan(() => repoTransaksi.retur(id, { alasan, nominal }));
export const refundAksi = (id: string) => jalan(() => repoTransaksi.refundSelesai(id));
export const tagihanAksi = (id: string, hitungUlang = false) => jalan(() => repoTransaksi.buatTagihan(id, { hitungUlang }));
export async function catatanAksi(id: string, catatan: string) {
  await requireAdmin();
  await repoTransaksi.simpanCatatan(id, catatan.slice(0, 1000));
  revalidatePath(`/admin/transaksi/${id}`);
}
