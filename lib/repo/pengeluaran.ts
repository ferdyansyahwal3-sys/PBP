import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { TIPE_BUKTI } from "./bukti";
import { adaSupabase } from "./index-mode";
import { bacaJson, tulisJson } from "./mock-store";
import { klienServis } from "./supabase-servis";

/** Pengeluaran operasional + kategorinya (PRD hal. 20). Hanya untuk admin: pemanggil wajib sudah lolos pengecekan sesi. */
export interface Kategori { id: string; nama: string; urutan: number }
export interface BarisPengeluaran {
  id: string; tanggal: string; kategori_id: string | null; nominal: number; catatan: string | null;
  nota_path: string | null; snake_id: string | null; dibuat_pada: string;
}
export type IsiPengeluaran = Omit<BarisPengeluaran, "id" | "dibuat_pada">;
export type HasilKategori = { ok: true } | { ok: false; error: string };

const BAWAAN = ["Pakan", "Perlengkapan & kandang", "Listrik & utilitas", "Iklan & promosi", "Perawatan & obat", "Lain-lain"];
interface Store { kategori: Kategori[]; pengeluaran: BarisPengeluaran[] }
const muat = () => bacaJson<Store>("pengeluaran", () => ({ kategori: BAWAAN.map((nama, i) => ({ id: `kat-${i + 1}`, nama, urutan: i + 1 })), pengeluaran: [] }));

let antre: Promise<unknown> = Promise.resolve();
function ubah<T>(fn: (s: Store) => T): Promise<T> {
  const jalan = antre.then(async () => { const s = await muat(); const r = fn(s); await tulisJson("pengeluaran", s); return r; });
  antre = jalan.catch(() => undefined);
  return jalan;
}
const gagal = (e: { message: string } | null) => { if (e) throw new Error(e.message); };
const db = () => klienServis();
const sama = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const GANDA: HasilKategori = { ok: false, error: "Kategori dengan nama itu sudah ada" };
const DIPAKAI: HasilKategori = { ok: false, error: "Kategori ini masih dipakai. Pindahkan pengeluarannya dulu." };

export const repoPengeluaran = {
  async kategori(): Promise<Kategori[]> {
    if (!adaSupabase) return [...(await muat()).kategori].sort((a, b) => a.urutan - b.urutan);
    const { data, error } = await db().from("expense_categories").select("*").order("urutan"); gagal(error);
    return (data ?? []) as Kategori[];
  },

  /** Semua pengeluaran, terbaru dulu. */
  async semua(): Promise<BarisPengeluaran[]> {
    let baris: BarisPengeluaran[];
    if (adaSupabase) {
      const { data, error } = await db().from("expenses").select("*"); gagal(error);
      baris = (data ?? []) as BarisPengeluaran[];
    } else baris = [...(await muat()).pengeluaran];
    return baris.sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.dibuat_pada.localeCompare(a.dibuat_pada));
  },

  async satu(id: string): Promise<BarisPengeluaran | null> {
    return (await this.semua()).find((x) => x.id === id) ?? null;
  },

  async simpan(id: string | null, isi: IsiPengeluaran): Promise<void> {
    if (adaSupabase) {
      const { error } = id ? await db().from("expenses").update(isi).eq("id", id) : await db().from("expenses").insert(isi);
      return gagal(error);
    }
    await ubah((s) => {
      const lama = id ? s.pengeluaran.find((x) => x.id === id) : null;
      if (lama) Object.assign(lama, isi);
      else s.pengeluaran.push({ ...isi, id: randomUUID(), dibuat_pada: new Date().toISOString() });
    });
  },

  /** Menghapus catatan sekaligus foto notanya. */
  async hapus(id: string): Promise<void> {
    const x = await this.satu(id);
    if (!x) return;
    if (adaSupabase) gagal((await db().from("expenses").delete().eq("id", id)).error);
    else await ubah((s) => { s.pengeluaran = s.pengeluaran.filter((y) => y.id !== id); });
    if (x.nota_path) await hapusNota(x.nota_path);
  },

  async tambahKategori(nama: string): Promise<HasilKategori> {
    const semua = await this.kategori();
    if (semua.some((k) => sama(k.nama, nama))) return GANDA;
    const urutan = Math.max(0, ...semua.map((k) => k.urutan)) + 1;
    if (adaSupabase) gagal((await db().from("expense_categories").insert({ nama, urutan })).error);
    else await ubah((s) => { s.kategori.push({ id: randomUUID(), nama, urutan }); });
    return { ok: true };
  },

  async ubahKategori(id: string, nama: string): Promise<HasilKategori> {
    if ((await this.kategori()).some((k) => k.id !== id && sama(k.nama, nama))) return GANDA;
    if (adaSupabase) gagal((await db().from("expense_categories").update({ nama }).eq("id", id)).error);
    else await ubah((s) => { const k = s.kategori.find((x) => x.id === id); if (k) k.nama = nama; });
    return { ok: true };
  },

  async hapusKategori(id: string): Promise<HasilKategori> {
    if ((await this.semua()).some((x) => x.kategori_id === id)) return DIPAKAI;
    if (adaSupabase) gagal((await db().from("expense_categories").delete().eq("id", id)).error);
    else await ubah((s) => { s.kategori = s.kategori.filter((x) => x.id !== id); });
    return { ok: true };
  },
};

// ---------- foto nota: bucket privat 'nota' (Supabase) atau .data/nota (mock) ----------
const NAMA_SAH = /^[A-Za-z0-9_-]+\.(jpg|png|webp|heic)$/;
const berkas = (nama: string) => path.join(process.cwd(), ".data", "nota", nama);

export async function simpanNota(bytes: Buffer, mime: string): Promise<string> {
  const nama = `${randomBytes(18).toString("base64url")}.${TIPE_BUKTI[mime]}`;
  if (adaSupabase) gagal((await db().storage.from("nota").upload(nama, bytes, { contentType: mime, upsert: false })).error);
  else {
    await mkdir(path.dirname(berkas(nama)), { recursive: true });
    await writeFile(berkas(nama), bytes);
  }
  return nama;
}

export async function hapusNota(nama: string): Promise<void> {
  if (!NAMA_SAH.test(nama)) return;
  if (adaSupabase) await db().storage.from("nota").remove([nama]);
  else await rm(berkas(nama), { force: true });
}

export async function bacaNota(nama: string): Promise<{ url: string } | { bytes: Buffer; mime: string } | null> {
  if (!NAMA_SAH.test(nama)) return null;
  if (adaSupabase) {
    const { data } = await db().storage.from("nota").createSignedUrl(nama, 300);
    return data?.signedUrl ? { url: data.signedUrl } : null;
  }
  try {
    const mime = Object.entries(TIPE_BUKTI).find(([, e]) => e === nama.split(".").pop())![0];
    return { bytes: await readFile(berkas(nama)), mime };
  } catch { return null; }
}
