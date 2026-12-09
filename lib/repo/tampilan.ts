import "server-only";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { adaSupabase } from "./index-mode";
import { klienAdmin } from "./supabase";
import type { SettingsPublik } from "../types";

/** Simpan tema web utama (settings.tema_tampilan). Dibaca layout tiap permintaan, jadi berlaku langsung tanpa deploy. */
export type Tema = SettingsPublik["tema_tampilan"];

export async function simpanTema(tema: Tema): Promise<void> {
  if (adaSupabase) {
    const { error } = await (await klienAdmin()).from("settings").update({ tema_tampilan: tema }).eq("id", 1);
    if (error) throw new Error(error.message);
    return;
  }
  const file = path.join(process.cwd(), ".data", "mock-ular.json");
  const s = JSON.parse(await readFile(file, "utf8").catch(() => "null"));
  if (!s) throw new Error("Data mock belum ada. Buka halaman toko sekali dulu.");
  s.settings = { ...s.settings, tema_tampilan: tema };
  await writeFile(file, JSON.stringify(s, null, 1));
}
