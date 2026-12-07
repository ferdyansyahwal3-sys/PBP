import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { MAKS_BUKTI, tipeDariIsi } from "@/lib/repo/bukti";
import { repo } from "@/lib/repo";
import { hapusNota, repoPengeluaran, simpanNota } from "@/lib/repo/pengeluaran";

export const runtime = "nodejs";
const Skema = z.object({
  id: z.string().max(64),
  tanggal: z.iso.date("Isi tanggal"),
  kategori_id: z.string().min(1, "Pilih kategori").max(64),
  nominal: z.coerce.number("Isi nominal").int("Nominal harus angka bulat").min(1, "Isi nominal").max(2_000_000_000, "Nominal terlalu besar"),
  catatan: z.string().max(300, "Catatan maksimal 300 huruf"),
  snake_id: z.string().max(64),
  hapus_nota: z.string(),
});
const gagal = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

/** Tambah/ubah pengeluaran, termasuk foto nota (lewat route karena server action dibatasi 2 MB). */
export async function POST(req: Request) {
  if (!(await getAdmin())) return gagal("Tidak diizinkan", 401);
  const f = await req.formData().catch(() => null);
  if (!f) return gagal("Data tidak terbaca");
  const teks = (k: string) => String(f.get(k) ?? "").trim();
  const p = Skema.safeParse(Object.fromEntries(Object.keys(Skema.shape).map((k) => [k, teks(k)])));
  if (!p.success) return gagal(p.error.issues[0].message);
  const d = p.data;

  const lama = d.id ? await repoPengeluaran.satu(d.id) : null;
  if (d.id && !lama) return gagal("Pengeluaran tidak ditemukan", 404);
  if (!(await repoPengeluaran.kategori()).some((k) => k.id === d.kategori_id)) return gagal("Pilih kategori");
  if (d.snake_id && !(await repo.getUlarAdmin(d.snake_id))) return gagal("Ular tidak ditemukan");

  let nota = lama?.nota_path ?? null;
  const file = f.get("nota");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAKS_BUKTI) return gagal("Ukuran foto nota maksimal 5 MB", 413);
    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = tipeDariIsi(bytes);
    if (!mime) return gagal("Foto nota harus jpg, png, webp, atau heic", 415);
    nota = await simpanNota(bytes, mime);
  } else if (d.hapus_nota === "1") nota = null;

  try {
    await repoPengeluaran.simpan(lama?.id ?? null, {
      tanggal: d.tanggal, kategori_id: d.kategori_id, nominal: d.nominal, catatan: d.catatan || null,
      snake_id: d.snake_id || null, nota_path: nota,
    });
  } catch (e) {
    if (nota && nota !== lama?.nota_path) await hapusNota(nota);
    throw e;
  }
  if (lama?.nota_path && lama.nota_path !== nota) await hapusNota(lama.nota_path);
  revalidatePath("/admin", "layout");
  return NextResponse.json({ ok: true });
}
