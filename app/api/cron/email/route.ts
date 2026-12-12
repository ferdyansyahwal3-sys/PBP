import { NextResponse } from "next/server";
import { kirimKedaluwarsa } from "@/lib/email/notif-order";
import { prosesAntrean } from "@/lib/kabar";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Dipanggil jadwal Vercel (vercel.json) sekali sehari. Vercel menyertakan CRON_SECRET; tanpa itu rute ini tertutup. */
export async function GET(req: Request) {
  const rahasia = process.env.CRON_SECRET;
  if (!rahasia || req.headers.get("authorization") !== `Bearer ${rahasia}`) return NextResponse.json({ ok: false }, { status: 401 });
  const terkirim = await kirimKedaluwarsa();
  // sisa antrean kabar ular baru; gagal di sini tidak boleh menggagalkan email pesanan
  const kabar = await prosesAntrean(30_000).catch((e: Error) => { console.error("kabar:", e.message); return 0; });
  return NextResponse.json({ ok: true, terkirim, kabar });
}
