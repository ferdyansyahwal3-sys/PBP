import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { sendNotification } from "web-push";
import { adaSupabase } from "./repo/index-mode";
import { repoNotif, type JenisLangganan } from "./repo/notif";
import { alamatSitus } from "./situs";

export interface IsiPush { judul: string; isi: string; url: string; tag?: string }

const kunci = () => {
  const publik = process.env.VAPID_PUBLIC_KEY?.trim(), rahasia = process.env.VAPID_PRIVATE_KEY?.trim();
  return publik && rahasia ? { publik, rahasia } : null;
};

/** Kunci publik untuk tombol "Nyalakan notifikasi". null = fitur belum diatur, tombol disembunyikan. */
export const kunciPush = () => kunci()?.publik ?? null;

/**
 * Kirim ke semua perangkat satu jenis. Tidak pernah melempar: notifikasi gagal tidak boleh membatalkan aksinya.
 * Mode mock tanpa kunci: ditulis ke .data/push-keluar/. Mengembalikan jumlah perangkat yang berhasil.
 */
export async function kirimPush(jenis: JenisLangganan, p: IsiPush): Promise<number> {
  try {
    const k = kunci();
    if (!k) {
      if (!adaSupabase) {
        const dir = path.join(process.cwd(), ".data", "push-keluar");
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, `${Date.now()}-${jenis}.json`), JSON.stringify(p, null, 1));
      }
      return 0;
    }
    const semua = await repoNotif.langganan(jenis);
    const opsi = {
      TTL: 24 * 3600,
      vapidDetails: { subject: process.env.VAPID_SUBJECT?.trim() || alamatSitus.replace(/^http:/, "https:"), publicKey: k.publik, privateKey: k.rahasia },
      timeout: 10_000,
    };
    let terkirim = 0;
    for (let i = 0; i < semua.length; i += 20) {
      await Promise.all(semua.slice(i, i + 20).map(async (l) => {
        try {
          await sendNotification({ endpoint: l.endpoint, keys: { p256dh: l.p256dh, auth: l.auth } }, JSON.stringify(p), opsi);
          terkirim++;
        } catch (e) {
          const kode = (e as { statusCode?: number }).statusCode;
          if (kode === 404 || kode === 410) await repoNotif.hapusLangganan(l.endpoint); // izin dicabut / aplikasi dihapus
          else console.error("push:", kode ?? (e as Error).message);
        }
      }));
    }
    return terkirim;
  } catch (e) {
    console.error("push:", (e as Error).message);
    return 0;
  }
}
