import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Gerbang pertama untuk /admin/* dan /api/admin/* (PRD §7). Lapis kedua tetap ada:
 * requireAdmin()/getAdmin() di layout panel, setiap aksi, dan setiap route admin. Jadi proxy ini bukan satu-satunya penjaga.
 *
 * Supabase: memvalidasi sesi ke server Auth (getUser, bukan sekadar membaca cookie) dan menyegarkan token ke cookie,
 * sesuatu yang tidak bisa dilakukan Server Component. Mock (dev): hanya memeriksa cookie ada; tanda tangannya
 * diperiksa lagi di requireAdmin().
 */
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function tolak(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  return NextResponse.redirect(new URL("/admin/masuk", req.url));
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const halamanMasuk = pathname === "/admin/masuk";

  if (!URL_ || !ANON) {
    if (halamanMasuk || req.cookies.has("pbp_admin")) return NextResponse.next();
    return tolak(req);
  }

  let res = NextResponse.next({ request: req });
  const db = createServerClient(URL_, ANON, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await db.auth.getUser();
  if (halamanMasuk) return data.user ? NextResponse.redirect(new URL("/admin/ular", req.url)) : res;
  return data.user ? res : tolak(req);
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
