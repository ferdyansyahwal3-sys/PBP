import "server-only";
import { randomUUID } from "node:crypto";
import { adaSupabase } from "./index-mode";
import { bacaJson, tulisJson } from "./mock-store";
import { klienServis } from "./supabase-servis";

/** Catatan pengiriman email nota (tabel email_log, migrasi 0140). */
export interface LogEmail { id: string; order_id: string; ke: string; subjek: string; status: "terkirim" | "gagal"; galat: string | null; dibuat_pada: string }

export async function catatEmail(x: Omit<LogEmail, "id" | "dibuat_pada">): Promise<void> {
  if (adaSupabase) {
    const { error } = await klienServis().from("email_log").insert(x);
    if (error) console.error("email_log:", error.message);
    return;
  }
  const l = await bacaJson<LogEmail[]>("email", () => []);
  l.push({ ...x, id: randomUUID(), dibuat_pada: new Date().toISOString() });
  await tulisJson("email", l);
}

export async function emailTerakhir(orderId: string): Promise<LogEmail | null> {
  if (adaSupabase) {
    const { data } = await klienServis().from("email_log").select("*").eq("order_id", orderId).order("dibuat_pada", { ascending: false }).limit(1).maybeSingle();
    return (data as LogEmail | null) ?? null;
  }
  return (await bacaJson<LogEmail[]>("email", () => [])).filter((x) => x.order_id === orderId).at(-1) ?? null;
}
