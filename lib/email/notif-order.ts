import "server-only";
import { statusOrder, dpDiterima } from "../hitung/status";
import { catatEmail, sudahTerkirim } from "../repo/email";
import { repoPengaturan } from "../repo/pengaturan";
import { penyimpan } from "../repo/penyimpan";
import { repoTransaksi } from "../repo/transaksi";
import { kirimPush } from "../push";
import { kirimEmail } from "./kirim";
import { buatNotif, untukAdmin, type JenisNotif, type KonteksNotif } from "./notif";

type Tambahan = Pick<KonteksNotif, "token" | "tambahanId" | "keterangan">;

/** Tujuan notifikasi admin: EMAIL_ADMIN, lalu email di Profil admin, lalu EMAIL_BALASAN. */
async function emailAdmin(): Promise<string> {
  const env = process.env.EMAIL_ADMIN?.trim();
  if (env) return env;
  const profil = await repoPengaturan.profil().catch(() => null);
  return profil?.email.trim() || process.env.EMAIL_BALASAN?.trim() || "";
}

/**
 * Kirim satu pemberitahuan. Tidak pernah melempar: email gagal tidak boleh membatalkan aksinya.
 * Hanya email ke pembeli yang dicatat (kartu "Email ke pembeli" di detail transaksi). `sekali` = lewati bila sudah pernah terkirim.
 */
export async function kirimNotif(jenis: JenisNotif, orderId: string, x: Tambahan = {}, sekali = false): Promise<boolean> {
  try {
    const d = await repoTransaksi.detail(orderId);
    if (!d) return false;
    if (untukAdmin(jenis)) // notifikasi HP tidak bergantung pada email
      await kirimPush("admin", {
        judul: jenis === "admin_pesanan" ? "Pesanan baru" : "Bukti bayar masuk",
        isi: `${d.ular?.nama ?? "Ball python"} · ${d.order.nama} · ${d.order.kode}`,
        url: `/admin/transaksi/${orderId}`,
        tag: `${jenis}-${d.order.kode}`,
      });
    const ke = untukAdmin(jenis) ? await emailAdmin() : d.order.email?.trim();
    if (!ke) return false;
    const set = await repoPengaturan.get();
    const nota = buatNotif(jenis, d, { situs: process.env.NEXT_PUBLIC_SITE_URL ?? "", wa: set.wa, rekening: set.rekening_list, ...x });
    if (!nota || (sekali && (await sudahTerkirim(orderId, nota.subjek)))) return false;
    let galat: string | null = null;
    try {
      await kirimEmail(ke, nota);
    } catch (e) {
      galat = (e as Error).message.slice(0, 300);
      console.error(`kirimNotif ${jenis}:`, galat);
    }
    if (!untukAdmin(jenis)) await catatEmail({ order_id: orderId, ke, subjek: nota.subjek, status: galat ? "gagal" : "terkirim", galat });
    return !galat;
  } catch (e) {
    console.error(`kirimNotif ${jenis}:`, (e as Error).message);
    return false;
  }
}

/** Pesanan baru: kabari pembeli, lalu admin (berurutan supaya tidak menabrak batas kecepatan Resend). */
export async function notifPesananBaru(kode: string): Promise<void> {
  const o = await penyimpan.orderByKode(kode).catch(() => null);
  if (!o) return;
  await kirimNotif("pesanan_dibuat", o.id);
  await kirimNotif("admin_pesanan", o.id);
}

const JENDELA = 3 * 24 * 3_600_000;

/** Jadwal harian: pesanan yang batasnya lewat dalam 3 hari terakhir dan belum dikabari. */
export async function kirimKedaluwarsa(sekarang = new Date()): Promise<number> {
  const [orders, payments] = await Promise.all([penyimpan.semuaOrder(), penyimpan.semuaPayment()]);
  let terkirim = 0;
  for (const o of orders) {
    const ps = payments.filter((p) => p.order_id === o.id);
    if (!o.email || statusOrder(o, ps, sekarang) !== "kedaluwarsa") continue;
    const batas = o.tipe === "booking" && dpDiterima(ps) ? o.booking_batas : o.batas_bayar;
    if (!batas || sekarang.getTime() - new Date(batas).getTime() > JENDELA) continue;
    if (await kirimNotif("kedaluwarsa", o.id, {}, true)) {
      terkirim++;
      await new Promise((r) => setTimeout(r, 600));
    }
  }
  return terkirim;
}
