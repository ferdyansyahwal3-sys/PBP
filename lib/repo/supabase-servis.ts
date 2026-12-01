import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Klien service-role (melewati RLS) — HANYA dipakai di route/aksi server kelompok Transaksi:
 * pembeli tidak punya sesi, jadi semua akses orders/payments/bukti lewat server yang sudah memvalidasi kode/token.
 * Kunci tidak pernah dikirim ke browser (tanpa NEXT_PUBLIC_).
 */
export function klienServis() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_SERVICE_ROLE_KEY belum diisi");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
