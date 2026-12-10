"use server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { cekBerkasYatim, hapusBerkasYatim, type HasilCek } from "@/lib/repo/berkas-yatim";

/** Pembersih berkas yatim bucket media. `lihat` hanya membaca; `hapus` menghitung ulang di server sebelum menghapus. */
type Hasil<T> = { ok: true; data: T } | { ok: false; error: string };

export async function lihatBerkasYatimAksi(): Promise<Hasil<HasilCek>> {
  await requireAdmin();
  try { return { ok: true, data: await cekBerkasYatim() }; }
  catch (e) { return { ok: false, error: e instanceof Error ? e.message : "Gagal memeriksa berkas" }; }
}

export async function hapusBerkasYatimAksi(masuk: unknown): Promise<Hasil<{ dihapus: number; dilewati: number }>> {
  await requireAdmin();
  const p = z.array(z.string().min(1).max(200)).min(1).max(2000).safeParse(masuk);
  if (!p.success) return { ok: false, error: "Pilih berkas dulu" };
  try { return { ok: true, data: await hapusBerkasYatim(p.data) }; }
  catch (e) { return { ok: false, error: e instanceof Error ? e.message : "Gagal menghapus" }; }
}
