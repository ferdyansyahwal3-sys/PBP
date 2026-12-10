"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { kirimNota } from "@/lib/email/nota-order";
import { kirimNotif } from "@/lib/email/notif-order";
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
export async function tolakAksi(paymentId: string, alasan: string) {
  return jalan(async () => {
    const h = await repoTransaksi.tolak(paymentId, alasan);
    if (h.ok && h.orderId) { const id = h.orderId; after(() => kirimNotif("bukti_ditolak", id)); }
    return h;
  });
}
export async function statusAksi(id: string, aksi: "dikemas" | "selesai" | "batal" | "kembaliKatalog", catatan = "") {
  return jalan(async () => {
    const h = await repoTransaksi.aksiStatus(id, aksi, catatan);
    if (h.ok && aksi === "batal") after(() => kirimNotif("batal", id));
    return h;
  });
}
/** Berhasil → pindah ke daftar (halaman detailnya sudah tidak ada). */
export async function hapusTransaksiAksi(id: string) {
  const h = await jalan(() => repoTransaksi.hapus(id));
  if (h.ok) redirect("/admin/transaksi");
  return h;
}
export async function kirimAksi(id: string, kurir: string, resi: string, ongkirAktual: number | null) {
  return jalan(async () => {
    const h = await repoTransaksi.kirim(id, { kurir, resi, ongkirAktual });
    if (h.ok) after(() => kirimNotif("dikirim", id));
    return h;
  });
}
export async function returAksi(id: string, alasan: string, nominal: number | null) {
  return jalan(async () => {
    const h = await repoTransaksi.retur(id, { alasan, nominal });
    if (h.ok) after(() => kirimNotif("retur", id));
    return h;
  });
}
export async function refundAksi(id: string) {
  return jalan(async () => {
    const h = await repoTransaksi.refundSelesai(id);
    if (h.ok) after(() => kirimNotif("refund", id));
    return h;
  });
}
export async function tagihanAksi(id: string, hitungUlang = false) {
  return jalan(async () => {
    const h = await repoTransaksi.buatTagihan(id, { hitungUlang });
    if (h.ok) after(() => kirimNotif("tagihan", id));
    return h;
  });
}
export async function tambahOngkirAksi(id: string, nominal: number, catatan: string) {
  return jalan(async () => {
    const h = await repoTransaksi.tambahOngkir(id, { nominal, catatan });
    if (h.ok) { const token = h.path.split("/").pop(); after(() => kirimNotif("ongkir_tambahan", id, { token })); }
    return h;
  });
}
export async function batalTambahanAksi(tambahanId: string) { return jalan(() => repoTransaksi.batalkanTambahan(tambahanId)); }
export async function accTambahanAksi(tambahanId: string) {
  return jalan(async () => {
    const h = await repoTransaksi.accTambahan(tambahanId);
    if (h.ok && h.orderId) { const id = h.orderId; after(() => kirimNota(id)); }
    return h;
  });
}
export async function tolakTambahanAksi(tambahanId: string, alasan: string) {
  return jalan(async () => {
    const h = await repoTransaksi.tolakTambahan(tambahanId, alasan);
    if (h.ok && h.orderId) { const id = h.orderId; after(() => kirimNotif("ongkir_ditolak", id, { tambahanId })); }
    return h;
  });
}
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
