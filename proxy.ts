import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_PEMBELI_SUPABASE } from "@/lib/akun-cookie";

/**
 * Gerbang pertama untuk /admin/* dan /api/admin/* (PRD §7). Lapis kedua tetap ada:
 * requireAdmin()/getAdmin() di layout panel, setiap aksi, dan setiap route admin. Jadi proxy ini bukan satu-satunya penjaga.
 *
 * Supabase: memvalidasi sesi ke server Auth (getUser, bukan sekadar membaca cookie) dan menyegarkan token ke cookie,
 * sesuatu yang tidak bisa dilakukan Server Component. Mock (dev): hanya memeriksa cookie ada; tanda tangannya
 * diperiksa lagi di requireAdmin().
 *
 * Halaman lain: hanya menyegarkan sesi akun pembeli (Supabase) bila cookie-nya ada. Bukan penjaga; halaman akun
 * memeriksa sesinya sendiri.
 */
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function tolak(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  return NextResponse.redirect(new URL("/admin/masuk", req.url));
}

function klien(req: NextRequest, pasang: (r: NextResponse) => void, nama?: string) {
  return createServerClient(URL_!, ANON!, {
    ...(nama ? { cookieOptions: { name: nama } } : {}),
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        const res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        pasang(res);
      },
    },
  });
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!/^\/(api\/)?admin(\/|$)/.test(pathname)) {
    let res = NextResponse.next({ request: req });
    if (URL_ && ANON && req.cookies.getAll().some((c) => c.name.startsWith(COOKIE_PEMBELI_SUPABASE)))
      await klien(req, (r) => { res = r; }, COOKIE_PEMBELI_SUPABASE).auth.getUser();
    return res;
  }
  const halamanMasuk = pathname === "/admin/masuk";

  if (!URL_ || !ANON) {
    if (halamanMasuk || req.cookies.has("pbp_admin")) return NextResponse.next();
    return tolak(req);
  }

  let res = NextResponse.next({ request: req });
  const db = klien(req, (r) => { res = r; });
  const [{ data }, cek] = await Promise.all([db.auth.getUser(), db.rpc("adalah_admin")]); // paralel: dua syarat tetap wajib
  const admin = Boolean(data.user) && cek.data === true;
  if (halamanMasuk) return admin ? NextResponse.redirect(new URL("/admin/ular", req.url)) : res;
  return admin ? res : tolak(req);
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*", "/((?!api|_next|.*\\..*).*)"] };
