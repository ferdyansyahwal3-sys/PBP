import "server-only";
import { randomUUID } from "node:crypto";
import { adaSupabase } from "./index-mode";
import { bacaJson, tulisJson } from "./mock-store";
import { klienServis } from "./supabase-servis";

/** Penyimpanan notifikasi (migrasi 0190). Semua lewat server; pemanggil yang memeriksa siapa admin/pembeli. */
export type JenisLangganan = "admin" | "pembeli";
export interface Langganan { endpoint: string; p256dh: string; auth: string; jenis: JenisLangganan; user_id: string | null; dibuat_pada: string }
export type StatusKirim = "antre" | "mengirim" | "terkirim" | "gagal" | "batal";
export interface Antrean { id: string; user_id: string; email: string; snake_ids: string[]; status: StatusKirim; galat: string | null; dibuat_pada: string; diambil_pada: string | null; dikirim_pada: string | null }

interface Store { langganan: Langganan[]; mati: string[]; dikabari: string[]; antrean: Antrean[] }
const muat = () => bacaJson<Store>("notif", () => ({ langganan: [], mati: [], dikabari: [], antrean: [] }));
let giliran: Promise<unknown> = Promise.resolve();
function ubah<T>(fn: (s: Store) => T): Promise<T> {
  const kerja = async () => { const s = await muat(); const r = fn(s); await tulisJson("notif", s); return r; };
  const jalan = giliran.then(kerja, kerja);
  giliran = jalan.catch(() => undefined);
  return jalan;
}

const gagal = (e: { message: string } | null) => { if (e) throw new Error(e.message); };
const PERANGKAT_MAKS = 5;
const BASI = 10 * 60_000; // baris "mengirim" yang tertinggal (fungsi terputus) boleh diambil lagi

export const repoNotif = {
  async langganan(jenis: JenisLangganan): Promise<Langganan[]> {
    if (!adaSupabase) return (await muat()).langganan.filter((x) => x.jenis === jenis);
    const { data, error } = await klienServis().from("push_langganan").select("*").eq("jenis", jenis);
    gagal(error);
    return (data ?? []) as Langganan[];
  },

  async simpanLangganan(x: Omit<Langganan, "dibuat_pada">): Promise<void> {
    const baris = { ...x, dibuat_pada: new Date().toISOString() };
    if (!adaSupabase) {
      return ubah((s) => {
        s.langganan = s.langganan.filter((l) => !(l.endpoint === x.endpoint && l.jenis === x.jenis));
        s.langganan.push(baris);
        const milik = s.langganan.filter((l) => l.jenis === x.jenis && l.user_id === x.user_id);
        const buang = new Set(milik.slice(0, -PERANGKAT_MAKS));
        s.langganan = s.langganan.filter((l) => !buang.has(l));
      });
    }
    const db = klienServis();
    gagal((await db.from("push_langganan").upsert(baris, { onConflict: "endpoint,jenis" })).error);
    let q = db.from("push_langganan").select("id").eq("jenis", x.jenis).order("dibuat_pada", { ascending: false });
    q = x.user_id ? q.eq("user_id", x.user_id) : q.is("user_id", null);
    const lebih = ((await q).data ?? []).slice(PERANGKAT_MAKS).map((l) => l.id);
    if (lebih.length) await db.from("push_langganan").delete().in("id", lebih);
  },

  /** `jenis` kosong = endpoint sudah mati, buang semuanya. */
  async hapusLangganan(endpoint: string, jenis?: JenisLangganan): Promise<void> {
    if (!adaSupabase) return ubah((s) => { s.langganan = s.langganan.filter((l) => l.endpoint !== endpoint || (jenis !== undefined && l.jenis !== jenis)); });
    let q = klienServis().from("push_langganan").delete().eq("endpoint", endpoint);
    if (jenis) q = q.eq("jenis", jenis);
    gagal((await q).error);
  },

  /** id pembeli yang mematikan email kabar ular */
  async emailMati(): Promise<Set<string>> {
    if (!adaSupabase) return new Set((await muat()).mati);
    const { data, error } = await klienServis().from("kabar_pref").select("user_id").eq("email_ular", false);
    gagal(error);
    return new Set((data ?? []).map((x) => x.user_id as string));
  },

  async emailAktif(userId: string): Promise<boolean> {
    return !(await repoNotif.emailMati()).has(userId);
  },

  async aturEmail(userId: string, aktif: boolean): Promise<void> {
    if (!adaSupabase) return ubah((s) => { s.mati = s.mati.filter((x) => x !== userId); if (!aktif) s.mati.push(userId); });
    gagal((await klienServis().from("kabar_pref").upsert({ user_id: userId, email_ular: aktif, diubah_pada: new Date().toISOString() })).error);
  },

  async dikabari(): Promise<Set<string>> {
    if (!adaSupabase) return new Set((await muat()).dikabari);
    const { data, error } = await klienServis().from("kabar_ular").select("snake_id");
    gagal(error);
    return new Set((data ?? []).map((x) => x.snake_id as string));
  },

  /** Menandai ular; hanya mengembalikan yang BARU ditandai, jadi klik ganda tidak mengirim dua kali. */
  async tandaiDikabari(ids: string[]): Promise<string[]> {
    if (!ids.length) return [];
    if (!adaSupabase) return ubah((s) => { const baru = ids.filter((i) => !s.dikabari.includes(i)); s.dikabari.push(...baru); return baru; });
    const { data, error } = await klienServis().from("kabar_ular").upsert(ids.map((snake_id) => ({ snake_id })), { onConflict: "snake_id", ignoreDuplicates: true }).select("snake_id");
    gagal(error);
    return (data ?? []).map((x) => x.snake_id as string);
  },

  /** Penerima yang emailnya masih antre digabung, supaya tidak dapat dua email. */
  async masukAntrean(penerima: { user_id: string; email: string }[], snakeIds: string[]): Promise<void> {
    if (!penerima.length) return;
    const antre: Antrean[] = await repoNotif.antrean("antre");
    const lama = new Map(antre.map((a) => [a.user_id, a]));
    const dibuat_pada = new Date().toISOString();
    const baru: Antrean[] = penerima.map((p) => ({
      id: lama.get(p.user_id)?.id ?? randomUUID(), user_id: p.user_id, email: p.email,
      snake_ids: [...new Set([...(lama.get(p.user_id)?.snake_ids ?? []), ...snakeIds])],
      status: "antre", galat: null, dibuat_pada: lama.get(p.user_id)?.dibuat_pada ?? dibuat_pada, diambil_pada: null, dikirim_pada: null,
    }));
    if (!adaSupabase) return ubah((s) => { const id = new Set(baru.map((b) => b.id)); s.antrean = [...s.antrean.filter((a) => !id.has(a.id)), ...baru]; });
    gagal((await klienServis().from("kabar_antrean").upsert(baru)).error);
  },

  async antrean(status: StatusKirim): Promise<Antrean[]> {
    if (!adaSupabase) return (await muat()).antrean.filter((a) => a.status === status);
    const { data, error } = await klienServis().from("kabar_antrean").select("*").eq("status", status).order("dibuat_pada").limit(1000);
    gagal(error);
    return (data ?? []) as Antrean[];
  },

  /** Ambil satu baris untuk dikirim. null = antrean kosong. Pengambilan bersyarat: dua proses tidak mendapat baris sama. */
  async ambilSatu(): Promise<Antrean | null> {
    const kini = new Date().toISOString();
    const basi = new Date(Date.now() - BASI).toISOString();
    if (!adaSupabase) {
      return ubah((s) => {
        const a = s.antrean.find((x) => x.status === "antre" || (x.status === "mengirim" && (x.diambil_pada ?? "") < basi));
        if (!a) return null;
        a.status = "mengirim"; a.diambil_pada = kini;
        return { ...a };
      });
    }
    const db = klienServis();
    const syarat = `status.eq.antre,and(status.eq.mengirim,diambil_pada.lt.${basi})`;
    for (let coba = 0; coba < 3; coba++) {
      const { data: calon, error } = await db.from("kabar_antrean").select("id").or(syarat).order("dibuat_pada").limit(1);
      gagal(error);
      if (!calon?.length) return null;
      const r = await db.from("kabar_antrean").update({ status: "mengirim", diambil_pada: kini }).eq("id", calon[0].id).or(syarat).select("*");
      gagal(r.error);
      if (r.data?.length) return r.data[0] as Antrean;
    }
    return null;
  },

  async selesai(id: string, status: "antre" | "terkirim" | "gagal" | "batal", galat: string | null = null): Promise<void> {
    const isi = { status, galat, dikirim_pada: status === "terkirim" ? new Date().toISOString() : null };
    if (!adaSupabase) return ubah((s) => { const a = s.antrean.find((x) => x.id === id); if (a) Object.assign(a, isi); });
    gagal((await klienServis().from("kabar_antrean").update(isi).eq("id", id)).error);
  },

  async terkirimSejak(iso: string): Promise<number> {
    if (!adaSupabase) return (await muat()).antrean.filter((a) => (a.dikirim_pada ?? "") >= iso).length;
    const { count, error } = await klienServis().from("kabar_antrean").select("id", { count: "exact", head: true }).gte("dikirim_pada", iso);
    gagal(error);
    return count ?? 0;
  },
};
