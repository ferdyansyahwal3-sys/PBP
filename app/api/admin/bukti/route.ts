import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { bacaBukti } from "@/lib/repo/bukti";

export const runtime = "nodejs";

/** Bukti bayar untuk admin: hanya dengan sesi admin. Supabase → redirect ke signed URL; mock → isi berkas. */
export async function GET(req: Request) {
  if (!(await getAdmin())) return new NextResponse("Tidak diizinkan", { status: 401 });
  const nama = new URL(req.url).searchParams.get("p") ?? "";
  const b = await bacaBukti(nama);
  if (!b) return new NextResponse("Tidak ditemukan", { status: 404 });
  if ("url" in b) return NextResponse.redirect(b.url);
  return new NextResponse(new Uint8Array(b.bytes), { headers: { "Content-Type": b.mime, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
