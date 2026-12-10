import { NextResponse } from "next/server";
import { kirimKedaluwarsa } from "@/lib/email/notif-order";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Dipanggil jadwal Vercel (vercel.json) sekali sehari. Vercel menyertakan CRON_SECRET; tanpa itu rute ini tertutup. */
export async function GET(req: Request) {
  const rahasia = process.env.CRON_SECRET;
  if (!rahasia || req.headers.get("authorization") !== `Bearer ${rahasia}`) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, terkirim: await kirimKedaluwarsa() });
}
