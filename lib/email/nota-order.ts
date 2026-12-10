import "server-only";
import { catatEmail } from "../repo/email";
import { repoPengaturan } from "../repo/pengaturan";
import { repoTransaksi } from "../repo/transaksi";
import { kirimEmail } from "./kirim";
import { buatNota } from "./nota";

export type HasilNota = { ok: true; ke: string } | { ok: false; error: string };

/** Susun dan kirim nota satu pesanan, hasilnya dicatat. Tidak pernah melempar: email gagal tidak boleh membatalkan acc. */
export async function kirimNota(orderId: string): Promise<HasilNota> {
  try {
    const d = await repoTransaksi.detail(orderId);
    if (!d) return { ok: false, error: "Pesanan tidak ditemukan" };
    const ke = d.order.email?.trim();
    if (!ke) return { ok: false, error: "Pembeli tidak mengisi email" };
    if (!d.payments.some((p) => p.status === "acc")) return { ok: false, error: "Belum ada pembayaran yang diterima" };
    const set = await repoPengaturan.get().catch(() => null); // nomor WA hanya pelengkap, nota tetap terkirim tanpanya
    const nota = buatNota(d, process.env.NEXT_PUBLIC_SITE_URL ?? "", { wa: set?.wa });
    try {
      await kirimEmail(ke, nota);
    } catch (e) {
      const galat = (e as Error).message.slice(0, 300);
      await catatEmail({ order_id: orderId, ke, subjek: nota.subjek, status: "gagal", galat });
      return { ok: false, error: galat };
    }
    await catatEmail({ order_id: orderId, ke, subjek: nota.subjek, status: "terkirim", galat: null });
    return { ok: true, ke };
  } catch (e) {
    console.error("kirimNota:", (e as Error).message);
    return { ok: false, error: "Email nota gagal diproses" };
  }
}
