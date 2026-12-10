import "server-only";
import { readdir, readFile, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { adaSupabase } from "./index-mode";
import { klienAdmin } from "./supabase";

/**
 * Berkas yatim di bucket `media`: berkas yang namanya tidak disebut data apa pun.
 * Aturan keras (dari Ferdy): JANGAN pernah menghapus foto/video yang sedang dipakai. Karena itu:
 *  1. "dipakai" = ada SATU saja yang menyebut nama berkas (fungsi SQL a_media_dipakai memeriksa seluruh tabel public
 *     dan metadata Auth; mock memeriksa seluruh .data/*.json);
 *  2. berkas berumur kurang dari BATAS_BARU_JAM tidak disentuh (unggahan yang belum disimpan di form tetap aman);
 *  3. berkas di DILINDUNGI tidak pernah disentuh;
 *  4. penghapusan menghitung ulang daftar yatim di server saat itu juga, dan hanya menghapus nama yang masih yatim.
 *     Daftar dari browser hanya dipakai sebagai pilihan, bukan sebagai perintah.
 */
export const BATAS_BARU_JAM = 24;
/** Awalan nama yang tidak pernah dihapus. 22a23f87…: diunggah Ferdy, belum jelas pemakaiannya. */
const DILINDUNGI = ["22a23f87"];

export interface BerkasYatim { nama: string; ukuran: number; dibuat: string }
export interface HasilCek {
  yatim: BerkasYatim[];
  totalUkuran: number;
  jumlahBerkas: number;
  dipakai: number;
  terlaluBaru: number;
  dilindungi: number;
}

interface Kandidat { nama: string; ukuran: number; dibuat: Date }

async function daftarSupabase(): Promise<{ semua: Kandidat[]; dipakai: Set<string> }> {
  const db = await klienAdmin();
  const semua: Kandidat[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await db.storage.from("media").list("", { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error(`Gagal membaca bucket: ${error.message}`);
    for (const o of data ?? []) {
      if (!o.id) continue; // folder
      semua.push({ nama: o.name, ukuran: Number((o.metadata as { size?: number } | null)?.size ?? 0), dibuat: new Date(o.created_at ?? NaN) }); // tanggal tak terbaca = dianggap baru (dilewati)
    }
    if ((data?.length ?? 0) < 1000) break;
  }
  if (!semua.length) return { semua, dipakai: new Set() };
  const { data: dipakai, error } = await db.rpc("a_media_dipakai", { p_nama: semua.map((k) => k.nama) });
  if (error) throw new Error(`Gagal memeriksa pemakaian berkas: ${error.message}. Jalankan migrasi 0173 dulu.`);
  return { semua, dipakai: new Set(dipakai as string[]) };
}

const dirMock = () => path.join(process.cwd(), "public", "uploads");
async function daftarMock(): Promise<{ semua: Kandidat[]; dipakai: Set<string> }> {
  const semua: Kandidat[] = [];
  for (const nama of await readdir(dirMock()).catch(() => [] as string[])) {
    const s = await stat(path.join(dirMock(), nama)).catch(() => null);
    if (s?.isFile()) semua.push({ nama, ukuran: s.size, dibuat: s.mtime });
  }
  const dd = path.join(process.cwd(), ".data");
  const teks = (await Promise.all((await readdir(dd).catch(() => [] as string[])).map((f) => readFile(path.join(dd, f), "utf8").catch(() => "")))).join("\n");
  return { semua, dipakai: new Set(semua.filter((k) => teks.includes(k.nama)).map((k) => k.nama)) };
}

export async function cekBerkasYatim(): Promise<HasilCek> {
  const { semua, dipakai } = await (adaSupabase ? daftarSupabase() : daftarMock());
  const batas = Date.now() - BATAS_BARU_JAM * 3600_000;
  const yatim: BerkasYatim[] = [];
  let terlalu = 0, lindung = 0;
  for (const k of semua) {
    if (dipakai.has(k.nama)) continue;
    if (DILINDUNGI.some((p) => k.nama.startsWith(p))) { lindung++; continue; }
    if (!(k.dibuat.getTime() < batas)) { terlalu++; continue; } // juga menolak tanggal tak terbaca
    yatim.push({ nama: k.nama, ukuran: k.ukuran, dibuat: k.dibuat.toISOString() });
  }
  return {
    yatim, totalUkuran: yatim.reduce((a, b) => a + b.ukuran, 0), jumlahBerkas: semua.length,
    dipakai: dipakai.size, terlaluBaru: terlalu, dilindungi: lindung,
  };
}

/** Hapus berkas yatim yang diminta. Daftar dihitung ulang di sini; nama yang sudah dipakai/baru/dilindungi dilewati. */
export async function hapusBerkasYatim(diminta: string[]): Promise<{ dihapus: number; dilewati: number }> {
  const sekarang = await cekBerkasYatim();
  const boleh = new Set(sekarang.yatim.map((b) => b.nama));
  const nama = [...new Set(diminta)].filter((n) => boleh.has(n));
  if (adaSupabase) {
    const db = await klienAdmin();
    for (let i = 0; i < nama.length; i += 100) {
      const { error } = await db.storage.from("media").remove(nama.slice(i, i + 100));
      if (error) throw new Error(`Gagal menghapus: ${error.message}`);
    }
  } else {
    for (const n of nama) await unlink(path.join(dirMock(), n)).catch(() => undefined);
  }
  return { dihapus: nama.length, dilewati: new Set(diminta).size - nama.length };
}
