import { NextResponse } from "next/server";
import { tujuanAman } from "@/lib/akun-tujuan";
import { repoAkun } from "@/lib/repo/akun";
import { adaSupabase } from "@/lib/repo/index-mode";

/** Titik balik Supabase Auth (Google, dan link konfirmasi email). Hanya mode Supabase. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const situs = process.env.NEXT_PUBLIC_SITE_URL ?? u.origin;
  const kode = u.searchParams.get("code");
  if (!adaSupabase || !kode) return NextResponse.redirect(new URL("/masuk?galat=google", situs));
  const h = await repoAkun.tukarKodeGoogle(kode);
  const ke = !h.ok ? "/masuk?galat=google" : h.baru ? "/" : tujuanAman(u.searchParams.get("lanjut"));
  return NextResponse.redirect(new URL(ke, situs));
}
