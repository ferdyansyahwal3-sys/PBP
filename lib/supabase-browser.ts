import { createClient } from "@supabase/supabase-js";

/** Klien browser hanya untuk upload ke URL bertanda dari server (tanpa sesi). */
export function klienBrowser() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
