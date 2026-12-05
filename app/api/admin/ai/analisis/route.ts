import { NextResponse } from "next/server";
import { z } from "zod";
import { analisisMorph } from "@/lib/ai/analisis";
import { getAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const Body = z.object({ morph: z.string().max(200), buatUlang: z.boolean().optional() });

/** POST /api/admin/ai/analisis { morph, buatUlang? } — hanya admin; kunci Gemini tidak pernah keluar dari server. */
export async function POST(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false, kode: "auth", pesan: "Sesi admin habis. Masuk lagi." }, { status: 401 });
  if (!req.headers.get("content-type")?.includes("application/json"))
    return NextResponse.json({ ok: false, kode: "input", pesan: "Permintaan tidak valid." }, { status: 415 });
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ ok: false, kode: "input", pesan: "Permintaan tidak valid." }, { status: 400 });

  const h = await analisisMorph(p.data.morph, p.data.buatUlang === true);
  const status = h.ok ? 200 : h.kode === "input" ? 400 : h.kode === "kuota" ? 429 : h.kode === "gagal" ? 502 : 503;
  return NextResponse.json(h, { status, headers: { "cache-control": "no-store" } });
}
