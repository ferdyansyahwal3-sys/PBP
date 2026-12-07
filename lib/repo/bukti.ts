import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { adaSupabase } from "./index-mode";
import { klienServis } from "./supabase-servis";

/** Bukti bayar: bucket privat (Supabase) atau .data/bukti (mock, di luar public/). Nama file acak. */
export const TIPE_BUKTI: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic" };
export const MAKS_BUKTI = 5 * 1024 * 1024;

/** Cek tanda tangan berkas (bukan hanya header Content-Type). */
export function tipeDariIsi(b: Buffer): string | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  if (b.subarray(4, 8).toString("latin1") === "ftyp" && /heic|heix|mif1|msf1/.test(b.subarray(8, 12).toString("latin1"))) return "image/heic";
  return null;
}

export async function simpanBukti(bytes: Buffer, mime: string): Promise<string> {
  const nama = `${randomBytes(18).toString("base64url")}.${TIPE_BUKTI[mime]}`;
  if (adaSupabase) {
    const { error } = await klienServis().storage.from("bukti").upload(nama, bytes, { contentType: mime, upsert: false });
    if (error) throw new Error(error.message);
  } else {
    const dir = path.join(process.cwd(), ".data", "bukti");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, nama), bytes);
  }
  return nama;
}

export async function hapusBerkas(nama: string): Promise<void> {
  if (!/^[A-Za-z0-9_-]+\.(jpg|png|webp|heic)$/.test(nama)) return;
  if (adaSupabase) await klienServis().storage.from("bukti").remove([nama]);
  else await rm(path.join(process.cwd(), ".data", "bukti", nama), { force: true });
}

/** Untuk admin: Supabase → signed URL 5 menit; mock → isi berkas. */
export async function bacaBukti(nama: string): Promise<{ url: string } | { bytes: Buffer; mime: string } | null> {
  if (!/^[A-Za-z0-9_-]+\.(jpg|png|webp|heic)$/.test(nama)) return null;
  if (adaSupabase) {
    const { data } = await klienServis().storage.from("bukti").createSignedUrl(nama, 300);
    return data?.signedUrl ? { url: data.signedUrl } : null;
  }
  try {
    const ext = nama.split(".").pop()!;
    const mime = Object.entries(TIPE_BUKTI).find(([, e]) => e === ext)![0];
    return { bytes: await readFile(path.join(process.cwd(), ".data", "bukti", nama)), mime };
  } catch { return null; }
}
