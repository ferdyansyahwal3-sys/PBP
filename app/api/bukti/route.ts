import { after, NextResponse } from "next/server";
import { z } from "zod";
import { kirimNotif } from "@/lib/email/notif-order";
import { batasi, ipKlien } from "@/lib/repo/ratelimit";
import { MAKS_BUKTI, simpanBukti, tipeDariIsi } from "@/lib/repo/bukti";
import { repoTransaksi } from "@/lib/repo/transaksi";

export const runtime = "nodejs";
const Skema = z.object({ kode: z.string().max(20).optional(), token: z.string().max(64).optional(), tambahan: z.string().max(64).optional(), rekening: z.string().min(2).max(120) });

/** Pembeli mengirim bukti bayar (DP/penuh lewat kode pesanan; pelunasan lewat token tagihan). */
export async function POST(req: Request) {
  const ip = await ipKlien();
  if (!batasi(`bukti:${ip}`, 8, 600)) return NextResponse.json({ ok: false, error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." }, { status: 429 });
  const f = await req.formData().catch(() => null);
  if (!f) return NextResponse.json({ ok: false, error: "Permintaan tidak valid" }, { status: 400 });
  const p = Skema.safeParse({ kode: f.get("kode") ?? undefined, token: f.get("token") ?? undefined, tambahan: f.get("tambahan") ?? undefined, rekening: f.get("rekening") });
  const file = f.get("file");
  if (!p.success || (!p.data.kode && !p.data.token && !p.data.tambahan)) return NextResponse.json({ ok: false, error: "Pilih rekening tujuan dan lampirkan bukti" }, { status: 400 });
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ ok: false, error: "Lampirkan foto bukti transfer" }, { status: 400 });
  if (file.size > MAKS_BUKTI) return NextResponse.json({ ok: false, error: "Ukuran foto maksimal 5 MB" }, { status: 413 });
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = tipeDariIsi(bytes);
  if (!mime) return NextResponse.json({ ok: false, error: "Format harus jpg, png, webp, atau heic" }, { status: 415 });
  const path = await simpanBukti(bytes, mime);
  const h = p.data.tambahan
    ? await repoTransaksi.kirimBuktiTambahan({ token: p.data.tambahan, buktiPath: path, rekeningTujuan: p.data.rekening })
    : await repoTransaksi.kirimBukti({ kode: p.data.kode, token: p.data.token, buktiPath: path, rekeningTujuan: p.data.rekening });
  if (!h.ok) return NextResponse.json(h, { status: 409 });
  const id = h.orderId;
  if (id) after(() => kirimNotif("admin_bukti", id));
  return NextResponse.json({ ok: true }); // id pesanan tidak diberikan ke pembeli
}
