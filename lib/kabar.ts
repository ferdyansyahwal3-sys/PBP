import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { emailUlarBaru } from "./email/kabar";
import { kirimEmail } from "./email/kirim";
import { kirimPush } from "./push";
import { repo } from "./repo";
import { repoAkunAdmin } from "./repo/akun-admin";
import { repoNotif } from "./repo/notif";
import { alamatSitus } from "./situs";
import type { UlarAdmin } from "./types";

/** Email kabar per 24 jam. Sisanya untuk email nota pesanan (paket gratis Resend ±100 per hari). */
const batasHarian = () => Math.max(0, Number(process.env.KABAR_EMAIL_PER_HARI || 70) || 0);
const JEDA = 600; // batas kecepatan Resend

const rahasia = () => process.env.SESSION_SECRET || process.env.MOCK_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const tanda = (userId: string) => createHmac("sha256", rahasia()).update(`berhenti:${userId}`).digest("base64url");
export const linkBerhenti = (userId: string) => `${alamatSitus}/berhenti?u=${encodeURIComponent(userId)}&t=${tanda(userId)}`;
export function tandaSah(userId: string, t: string): boolean {
  if (!rahasia()) return false;
  const a = Buffer.from(t), b = Buffer.from(tanda(userId));
  return a.length === b.length && timingSafeEqual(a, b);
}

const bisaDikabarkan = (u: UlarAdmin) => u.tampil && (u.status.kode === "ready" || u.status.kode === "po");

export interface RingkasKabar {
  belum: { id: string; nama: string; morph: string }[];
  penerimaEmail: number;
  perangkat: number;
  antre: number;
}

/** Untuk kartu "Kabari customer" di admin. */
export async function ringkasKabar(daftar: UlarAdmin[]): Promise<RingkasKabar> {
  const [sudah, akun, mati, langganan, antre] = await Promise.all([
    repoNotif.dikabari(), repoAkunAdmin.daftar(), repoNotif.emailMati(), repoNotif.langganan("pembeli"), repoNotif.antrean("antre"),
  ]);
  return {
    belum: daftar.filter((u) => bisaDikabarkan(u) && !sudah.has(u.id)).map(({ id, nama, morph }) => ({ id, nama, morph })),
    penerimaEmail: akun.filter((a) => a.email && !mati.has(a.id)).length,
    perangkat: langganan.length,
    antre: antre.length,
  };
}

/** Menandai ular, memasukkan email ke antrean, dan mengirim notifikasi HP. Email dikirim lewat `prosesAntrean`. */
export async function buatKabar(ids: string[]): Promise<{ ular: number; email: number; push: number }> {
  const daftar = (await repo.listUlarAdmin()).filter((u) => ids.includes(u.id) && bisaDikabarkan(u));
  const baru = new Set(await repoNotif.tandaiDikabari(daftar.map((u) => u.id)));
  const ular = daftar.filter((u) => baru.has(u.id));
  if (!ular.length) return { ular: 0, email: 0, push: 0 };
  const [akun, mati] = await Promise.all([repoAkunAdmin.daftar(), repoNotif.emailMati()]);
  const penerima = akun.filter((a) => a.email && !mati.has(a.id)).map((a) => ({ user_id: a.id, email: a.email }));
  await repoNotif.masukAntrean(penerima, ular.map((u) => u.id));
  const satu = ular.length === 1 ? ular[0] : null;
  const push = await kirimPush("pembeli", {
    judul: satu ? `Ular baru: ${satu.nama}` : `${ular.length} ular baru di katalog`,
    isi: satu ? `${satu.morph} · ${satu.jenis_kelamin}` : ular.map((u) => u.nama).join(", ").slice(0, 120),
    url: satu ? `/ular/${satu.slug}` : "/katalog",
    tag: "ular-baru",
  });
  return { ular: ular.length, email: penerima.length, push };
}

/** Kirim email yang antre sampai habis, kena batas harian, atau waktunya habis (batas fungsi server). */
export async function prosesAntrean(anggaranMs = 40_000): Promise<number> {
  const mulai = Date.now();
  let jatah = batasHarian() - (await repoNotif.terkirimSejak(new Date(mulai - 24 * 3_600_000).toISOString()));
  if (jatah <= 0) return 0;
  const publik = new Map((await repo.listUlarPublik()).map((u) => [u.id, u]));
  let terkirim = 0, gagalBeruntun = 0;
  while (jatah > 0 && Date.now() - mulai < anggaranMs && gagalBeruntun < 3) {
    const a = await repoNotif.ambilSatu();
    if (!a) break;
    // ular yang keburu terjual atau disembunyikan tidak ikut dikirim
    const ular = a.snake_ids.flatMap((id) => { const u = publik.get(id); return u && (u.status.kode === "ready" || u.status.kode === "po") ? [u] : []; });
    if (!ular.length || (await repoNotif.emailMati()).has(a.user_id)) { await repoNotif.selesai(a.id, "batal"); continue; }
    try {
      await kirimEmail(a.email, emailUlarBaru(ular, alamatSitus, linkBerhenti(a.user_id)));
      await repoNotif.selesai(a.id, "terkirim");
      terkirim++; jatah--; gagalBeruntun = 0;
    } catch (e) {
      const galat = (e as Error).message.slice(0, 300);
      console.error("kabar:", galat);
      // jatah layanan email habis: kembalikan ke antrean, lanjut di jadwal berikutnya
      if (galat.includes("(429)")) { await repoNotif.selesai(a.id, "antre", galat); break; }
      await repoNotif.selesai(a.id, "gagal", galat);
      gagalBeruntun++;
    }
    await new Promise((r) => setTimeout(r, JEDA));
  }
  return terkirim;
}
