import { NextResponse } from "next/server";
import { sesiPembeli } from "@/lib/repo/akun";
import { bacaBukti } from "@/lib/repo/bukti";
import { repoTransaksi } from "@/lib/repo/transaksi";

export const runtime = "nodejs";

/** Foto makan hanya untuk akun pemilik booking. Selain itu selalu 404, supaya keberadaannya tidak bocor. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await sesiPembeli();
  const path = s ? await repoTransaksi.pathFotoMakan((await params).id, s.id) : null;
  const b = path ? await bacaBukti(path) : null;
  if (!b) return new NextResponse("Tidak ditemukan", { status: 404 });
  if ("url" in b) return NextResponse.redirect(b.url);
  return new NextResponse(new Uint8Array(b.bytes), { headers: { "Content-Type": b.mime, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
