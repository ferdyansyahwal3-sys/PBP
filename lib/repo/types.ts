import type { KontenBeranda, SettingsPublik, UlarAdmin, UlarInput, UlarPublik } from "../types";

export type HasilSimpan = { ok: true; id: string; slug: string } | { ok: false; error: string; field?: string };

/**
 * Satu-satunya pintu data. Implementasi: `mock.ts` (berkas JSON, tanpa Supabase) dan `supabase.ts`.
 * Halaman dan aksi hanya mengenal interface ini.
 */
export interface Repo {
  readonly mode: "mock" | "supabase";

  // publik (hanya ular `tampil`, tanpa catatan_internal/modal)
  getSettingsPublik(): Promise<SettingsPublik>;
  getKontenBeranda(): Promise<KontenBeranda>;
  listUlarPublik(): Promise<UlarPublik[]>;
  getUlarPublik(slug: string): Promise<UlarPublik | null>;

  // admin (pemanggil wajib sudah lolos requireAdmin)
  listUlarAdmin(): Promise<UlarAdmin[]>;
  getUlarAdmin(id: string): Promise<UlarAdmin | null>;
  simpanUlar(input: UlarInput): Promise<HasilSimpan>;
  setTampil(id: string, tampil: boolean): Promise<void>;
  setStatusDasar(id: string, status: "tersedia" | "po"): Promise<{ ok: boolean; error?: string }>;
  hapusUlar(id: string): Promise<{ ok: boolean; error?: string }>;
  duplikatUlar(id: string): Promise<HasilSimpan>;
}
