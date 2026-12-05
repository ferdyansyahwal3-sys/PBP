/** Nama dan opsi cookie akun pembeli. Tanpa dependensi server supaya bisa dipakai proxy.ts. */
export const COOKIE_PEMBELI_SUPABASE = "pbp-pembeli";
/** Dibaca JavaScript di Beranda untuk menampilkan panduan pasang sekali setelah akun jadi (M6). */
export const COOKIE_PASANG = "pbp_pasang";

export const opsiCookie = (maxAge: number) => ({
  httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge,
});
