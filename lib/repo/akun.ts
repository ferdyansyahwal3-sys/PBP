import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { COOKIE_PASANG } from "../akun-cookie";
import { labelStatus } from "../hitung/label";
import { dpDiterima, statusOrder, sudahLunas } from "../hitung/status";
import { adaSupabase } from "./index-mode";
import { bacaKlaim, hapusKlaim, tambahKlaim } from "./akun-klaim";
import { akunMock } from "./akun-mock";
import { akunSupabase } from "./akun-supabase";
import { penyimpan } from "./penyimpan";
import { jadiProfil, type HasilAkun, type PenyimpanAkun, type PesananAkun, type Profil } from "./akun-types";

/** Layanan akun pembeli (Revisi 1 E): satu pintu untuk halaman dan aksi. Pembeli hanya pernah diberi datanya sendiri. */
const simpan: PenyimpanAkun = adaSupabase ? akunSupabase : akunMock;

export const sesiPembeli = cache(() => simpan.sesi());

export const googleAktif = () => (adaSupabase ? process.env.GOOGLE_LOGIN === "1" : Boolean(process.env.MOCK_SESSION_SECRET));

/** Setelah akun jadi / berhasil masuk: pesanan yang dibuat di browser ini jadi milik akun, datanya tersimpan. */
async function sesudahMasuk(h: HasilAkun): Promise<HasilAkun> {
  if (!h.ok) return h;
  const id = h.pembeli.id;
  const klaim = await bacaKlaim();
  if (klaim) {
    for (const kode of klaim.kode) await simpan.hubungkan(id, kode);
    await simpan.simpanProfil(id, { ...klaim.profil, email: klaim.profil.email || h.pembeli.email });
    await hapusKlaim();
  } else if (h.baru) {
    await simpan.simpanProfil(id, jadiProfil({ nama: h.pembeli.nama, email: h.pembeli.email }));
  }
  if (h.baru) (await cookies()).set(COOKIE_PASANG, "1", { path: "/", maxAge: 60 * 60 * 24, sameSite: "lax" });
  return h;
}

export const repoAkun = {
  daftar: async (p: { nama: string; email: string; password: string }) => sesudahMasuk(await simpan.daftar(p)),
  masuk: async (email: string, password: string) => sesudahMasuk(await simpan.masuk(email, password)),
  googleTiruan: async (nama: string, email: string): Promise<HasilAkun> =>
    adaSupabase ? { ok: false, error: "Tidak tersedia" } : sesudahMasuk(await akunMock.masukGoogleTiruan(nama, email)),
  urlGoogle: (balik: string) => akunSupabase.urlGoogle(balik),
  tukarKodeGoogle: async (kode: string) => sesudahMasuk(await akunSupabase.tukarKode(kode)),
  keluar: () => simpan.keluar(),
  profil: (id: string) => simpan.profil(id),
  simpanProfil: (id: string, p: Profil) => simpan.simpanProfil(id, p),

  /** Dipanggil setelah pesanan dibuat. Sudah masuk → langsung tersimpan di akun; belum → dicatat di cookie klaim. */
  async catatPesanan(kode: string, isian: Partial<Record<string, unknown>>): Promise<void> {
    try {
      const p = jadiProfil(isian);
      const s = await sesiPembeli();
      if (!s) return await tambahKlaim(kode, p);
      await simpan.hubungkan(s.id, kode);
      await simpan.simpanProfil(s.id, { ...p, email: p.email || s.email });
    } catch (e) {
      console.error("akun: gagal mencatat pesanan", (e as Error).message); // pesanan tetap jadi
    }
  },

  /** Kode pesanan milik browser ini yang sudah dibayar (bukti terkirim) tapi belum punya akun. null = tidak wajib. */
  async pesananWajibAkun(): Promise<{ kode: string; profil: Profil } | null> {
    const klaim = await bacaKlaim();
    if (!klaim || (await sesiPembeli())) return null;
    for (const kode of [...klaim.kode].reverse()) {
      const o = await penyimpan.orderByKode(kode);
      if (!o || o.akun_id) continue;
      const ps = await penyimpan.paymentsOf(o.id);
      if (ps.some((p) => p.status === "menunggu" || p.status === "acc")) return { kode, profil: klaim.profil };
    }
    return null;
  },

  async pesanan(id: string): Promise<PesananAkun[]> {
    const orders = await simpan.pesananMilik(id);
    if (!orders.length) return [];
    const { repo } = await import("./index");
    const ular = new Map((await repo.listUlarPublik()).map((u) => [u.id, u.nama]));
    const baris = await Promise.all(orders.map(async (o) => {
      const ps = await penyimpan.paymentsOf(o.id);
      const st = statusOrder(o, ps);
      return {
        kode: o.kode, tipe: o.tipe, status: st, label: labelStatus(st, { tipe: o.tipe, lunas: sudahLunas(ps), dpDiterima: dpDiterima(ps) }),
        namaUlar: ular.get(o.snake_id) ?? "Ball python", total: o.total, dibuat_pada: o.dibuat_pada,
      };
    }));
    return baris.sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada));
  },
};
