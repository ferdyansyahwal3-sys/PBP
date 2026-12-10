import { revalidatePath } from "next/cache";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { kirimNotif } from "@/lib/email/notif-order";
import { hapusBerkas, MAKS_BUKTI, simpanBukti, tipeDariIsi } from "@/lib/repo/bukti";
import { repoTransaksi } from "@/lib/repo/transaksi";

export const runtime = "nodejs";
const Skema = z.object({ id: z.string().min(1).max(64), keterangan: z.string().max(200) });
const gagal = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

/** Admin mengunggah foto makan booking (S4). Disimpan di penyimpanan privat yang sama dengan bukti bayar. */
export async function POST(req: Request) {
  if (!(await getAdmin())) return gagal("Tidak diizinkan", 401);
  const f = await req.formData().catch(() => null);
  const p = Skema.safeParse({ id: f?.get("id"), keterangan: f?.get("keterangan") ?? "" });
  const file = f?.get("file");
  if (!p.success || !(file instanceof File) || file.size === 0) return gagal("Pilih foto makan", 400);
  if (file.size > MAKS_BUKTI) return gagal("Ukuran foto maksimal 5 MB", 413);
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = tipeDariIsi(bytes);
  if (!mime) return gagal("Format harus jpg, png, webp, atau heic", 415);
  const path = await simpanBukti(bytes, mime);
  const h = await repoTransaksi.tambahFotoMakan(p.data.id, { path, keterangan: p.data.keterangan });
  if (!h.ok) await hapusBerkas(path);
  else {
    revalidatePath("/admin", "layout");
    after(() => kirimNotif("foto_makan", p.data.id, { keterangan: p.data.keterangan }));
  }
  return NextResponse.json(h, { status: h.ok ? 200 : 409 });
}
