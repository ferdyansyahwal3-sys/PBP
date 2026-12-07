"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { repoPengeluaran, type HasilKategori } from "@/lib/repo/pengeluaran";

async function jalan(f: () => Promise<HasilKategori>): Promise<HasilKategori> {
  await requireAdmin();
  const h = await f();
  revalidatePath("/admin", "layout");
  return h;
}
const nama = (s: string) => String(s).trim().slice(0, 60);
const KOSONG: HasilKategori = { ok: false, error: "Isi nama kategori" };

export async function hapusPengeluaranAksi(id: string) { return jalan(async () => { await repoPengeluaran.hapus(id); return { ok: true }; }); }
export async function tambahKategoriAksi(n: string) { return jalan(async () => (nama(n) ? repoPengeluaran.tambahKategori(nama(n)) : KOSONG)); }
export async function ubahKategoriAksi(id: string, n: string) { return jalan(async () => (nama(n) ? repoPengeluaran.ubahKategori(id, nama(n)) : KOSONG)); }
export async function hapusKategoriAksi(id: string) { return jalan(() => repoPengeluaran.hapusKategori(id)); }
