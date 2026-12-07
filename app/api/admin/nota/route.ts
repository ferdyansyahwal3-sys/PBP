import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { bacaNota } from "@/lib/repo/pengeluaran";

export const runtime = "nodejs";

/** Foto nota pengeluaran: hanya dengan sesi admin. */
export async function GET(req: Request) {
  if (!(await getAdmin())) return new NextResponse("Tidak diizinkan", { status: 401 });
  const b = await bacaNota(new URL(req.url).searchParams.get("p") ?? "");
  if (!b) return new NextResponse("Tidak ditemukan", { status: 404 });
  if ("url" in b) return NextResponse.redirect(b.url);
  return new NextResponse(new Uint8Array(b.bytes), { headers: { "Content-Type": b.mime, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
