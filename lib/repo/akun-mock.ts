import "server-only";
import { createHmac, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { opsiCookie } from "../akun-cookie";
import { bacaJson, tulisJson } from "./mock-store";
import { penyimpanMock } from "./transaksi-mock";
import type { HasilAkun, Pembeli, PenyimpanAkun, Profil } from "./akun-types";

/**
 * Akun pembeli mode tiruan (dev): .data/mock-akun.json, password di-scrypt, sesi = cookie bertanda HMAC.
 * Butuh MOCK_SESSION_SECRET; tanpanya akun tiruan mati (sama seperti admin tiruan).
 */
interface Baris { id: string; email: string; nama: string; sandi: string | null; penyedia: "email" | "google"; profil: Profil | null; dibuat_pada: string; masuk_terakhir?: string }
interface Store { akun: Baris[] }
const muat = () => bacaJson<Store>("akun", () => ({ akun: [] }));

let antre: Promise<unknown> = Promise.resolve();
function ubah<T>(fn: (s: Store) => T | Promise<T>): Promise<T> {
  const kerja = async () => { const s = await muat(); const r = await fn(s); await tulisJson("akun", s); return r; };
  const jalan = antre.then(kerja, kerja);
  antre = jalan.catch(() => undefined);
  return jalan;
}

const COOKIE = "pbp_pembeli";
const DURASI = 60 * 60 * 24 * 60;
const kunci = promisify(scrypt) as (p: string, s: Buffer, n: number) => Promise<Buffer>;

async function hashSandi(p: string) {
  const garam = randomBytes(16);
  return `${garam.toString("base64url")}.${(await kunci(p, garam, 32)).toString("base64url")}`;
}
async function cocokSandi(p: string, simpan: string) {
  const [g, h] = simpan.split(".");
  const a = Buffer.from(h, "base64url"), b = await kunci(p, Buffer.from(g, "base64url"), 32);
  return a.length === b.length && timingSafeEqual(a, b);
}

const tanda = (v: string) => createHmac("sha256", process.env.MOCK_SESSION_SECRET ?? "").update(`pembeli:${v}`).digest("base64url");

async function buatSesi(id: string) {
  await ubah((s) => { const x = s.akun.find((u) => u.id === id); if (x) x.masuk_terakhir = new Date().toISOString(); });
  const isi = `${id}.${Date.now() + DURASI * 1000}`;
  (await cookies()).set(COOKIE, `${isi}.${tanda(isi)}`, opsiCookie(DURASI));
}
const publik = (b: Baris): Pembeli => ({ id: b.id, email: b.email, nama: b.nama });
const belumSiap: HasilAkun = { ok: false, error: "Akun tiruan belum dikonfigurasi (isi MOCK_SESSION_SECRET, lihat .env.example)" };
const salah: HasilAkun = { ok: false, error: "Email atau password salah" };

export const akunMock: PenyimpanAkun & { masukGoogleTiruan(nama: string, email: string): Promise<HasilAkun> } = {
  async sesi() {
    if (!process.env.MOCK_SESSION_SECRET) return null;
    const v = (await cookies()).get(COOKIE)?.value?.split(".");
    if (!v || v.length !== 3) return null;
    const [id, exp, sig] = v;
    const a = Buffer.from(sig), b = Buffer.from(tanda(`${id}.${exp}`));
    if (a.length !== b.length || !timingSafeEqual(a, b) || Number(exp) < Date.now()) return null;
    const x = (await muat()).akun.find((u) => u.id === id);
    return x ? publik(x) : null;
  },

  async daftar({ nama, email, password }) {
    if (!process.env.MOCK_SESSION_SECRET) return belumSiap;
    const sandi = await hashSandi(password);
    const baru = await ubah((s) => {
      if (s.akun.some((u) => u.email === email)) return null;
      const b: Baris = { id: randomUUID(), email, nama, sandi, penyedia: "email", profil: null, dibuat_pada: new Date().toISOString() };
      s.akun.push(b);
      return b;
    });
    if (!baru) return { ok: false, terdaftar: true, error: "Email ini sudah terdaftar." };
    await buatSesi(baru.id);
    return { ok: true, pembeli: publik(baru), baru: true };
  },

  async masuk(email, password) {
    if (!process.env.MOCK_SESSION_SECRET) return belumSiap;
    const x = (await muat()).akun.find((u) => u.email === email);
    if (!x?.sandi || !(await cocokSandi(password, x.sandi))) return salah;
    await buatSesi(x.id);
    return { ok: true, pembeli: publik(x), baru: false };
  },

  /** Pengganti layar Google selama kunci belum ada. Hanya mode tiruan; tidak boleh mengambil alih akun ber-password. */
  async masukGoogleTiruan(nama, email) {
    if (!process.env.MOCK_SESSION_SECRET) return belumSiap;
    const r = await ubah((s) => {
      const ada = s.akun.find((u) => u.email === email);
      if (ada) return ada.penyedia === "google" ? { b: ada, baru: false } : null;
      const b: Baris = { id: randomUUID(), email, nama, sandi: null, penyedia: "google", profil: null, dibuat_pada: new Date().toISOString() };
      s.akun.push(b);
      return { b, baru: true };
    });
    if (!r) return { ok: false, error: "Email ini terdaftar dengan password. Masuk pakai password." };
    await buatSesi(r.b.id);
    return { ok: true, pembeli: publik(r.b), baru: r.baru };
  },

  async keluar() { (await cookies()).delete(COOKIE); },
  async profil(id) { return (await muat()).akun.find((u) => u.id === id)?.profil ?? null; },
  async simpanProfil(id, p) {
    await ubah((s) => { const x = s.akun.find((u) => u.id === id); if (x) { x.profil = p; x.nama = p.nama || x.nama; } });
  },
  async hubungkan(id, kode) {
    const o = await penyimpanMock.orderByKode(kode);
    if (o && !o.akun_id) await penyimpanMock.patchOrder(o.id, { akun_id: id });
  },
  async pesananMilik(id) { return (await penyimpanMock.semuaOrder()).filter((o) => o.akun_id === id); },
};
