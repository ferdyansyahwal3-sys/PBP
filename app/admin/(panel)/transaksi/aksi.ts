"use server";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { kirimNota } from "@/lib/email/nota-order";
import { hapusBerkas } from "@/lib/repo/bukti";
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

/** Pembayaran diterima → nota terkirim otomatis (setelah jawaban ke admin, jadi tidak memperlambat). */
export async function accAksi(paymentId: string) {
  return jalan(async () => {
    const h = await repoTransaksi.acc(paymentId);
    if (h.ok && h.orderId) { const id = h.orderId; after(() => kirimNota(id)); }
    return h;
  });
}
export async function tolakAksi(paymentId: string, alasan: string) { return jalan(() => repoTransaksi.tolak(paymentId, alasan)); }
export async function statusAksi(id: string, aksi: "dikemas" | "selesai" | "batal" | "kembaliKatalog", catatan = "") { return jalan(() => repoTransaksi.aksiStatus(id, aksi, catatan)); }
export async function kirimAksi(id: string, kurir: string, resi: string, ongkirAktual: number | null) { return jalan(() => repoTransaksi.kirim(id, { kurir, resi, ongkirAktual })); }
export async function returAksi(id: string, alasan: string, nominal: number | null) { return jalan(() => repoTransaksi.retur(id, { alasan, nominal })); }
export async function refundAksi(id: string) { return jalan(() => repoTransaksi.refundSelesai(id)); }
export async function tagihanAksi(id: string, hitungUlang = false) { return jalan(() => repoTransaksi.buatTagihan(id, { hitungUlang })); }
export async function tambahOngkirAksi(id: string, nominal: number, catatan: string) { return jalan(() => repoTransaksi.tambahOngkir(id, { nominal, catatan })); }
export async function batalTambahanAksi(tambahanId: string) { return jalan(() => repoTransaksi.batalkanTambahan(tambahanId)); }
export async function accTambahanAksi(tambahanId: string) {
  return jalan(async () => {
    const h = await repoTransaksi.accTambahan(tambahanId);
    if (h.ok && h.orderId) { const id = h.orderId; after(() => kirimNota(id)); }
    return h;
  });
}
export async function tolakTambahanAksi(tambahanId: string, alasan: string) { return jalan(() => repoTransaksi.tolakTambahan(tambahanId, alasan)); }
export async function hapusFotoMakanAksi(fotoId: string) {
  return jalan(async () => {
    const h = await repoTransaksi.hapusFotoMakan(fotoId);
    if (h.ok) await hapusBerkas(h.path);
    return h;
  });
}
export async function catatanAksi(id: string, catatan: string) {
  await requireAdmin();
  await repoTransaksi.simpanCatatan(id, catatan.slice(0, 1000));
  revalidatePath(`/admin/transaksi/${id}`);
}
