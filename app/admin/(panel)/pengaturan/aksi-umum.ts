"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { repoPengaturan } from "@/lib/repo/pengaturan";
import { simpanTema } from "@/lib/repo/tampilan";

/** Aksi tab Booking & PO, Penahanan, Tampilan (kelompok I). Berkas terpisah dari aksi.ts supaya mudah digabung. */
type Hasil = { ok: true } | { ok: false; error: string };
const segarkan = () => { revalidatePath("/admin", "layout"); revalidatePath("/", "layout"); };
const galat = (p: z.ZodError): Hasil => ({ ok: false, error: p.issues[0]?.message ?? "Periksa isian" });

const KELIPATAN = z.number().int().min(30).max(90).refine((n) => n % 10 === 0, "DP kelipatan 10%");
const BookingPO = z.object({
  dp_opsi: z.array(KELIPATAN).min(1, "Pilih minimal satu opsi DP").max(7).transform((a) => [...new Set(a)].sort((x, y) => x - y)),
  po_dp_persen: KELIPATAN,
  biaya_makan_mingguan: z.number().int().min(0, "Biaya makan tidak boleh minus").max(1_000_000),
  booking_maks_hari: z.number().int().min(7, "Minimal 7 hari").max(120, "Maksimal 120 hari"),
}).refine((v) => v.dp_opsi.includes(v.po_dp_persen), { message: "DP awal PO harus salah satu opsi DP", path: ["po_dp_persen"] });

export async function simpanBookingPOAksi(masuk: unknown): Promise<Hasil> {
  await requireAdmin();
  const p = BookingPO.safeParse(masuk);
  if (!p.success) return galat(p.error);
  await repoPengaturan.simpan(p.data);
  segarkan();
  return { ok: true };
}

const Penahanan = z.object({ tahan_jam: z.number().int().min(1, "Minimal 1 jam").max(168, "Maksimal 168 jam (7 hari)") });
export async function simpanPenahananAksi(masuk: unknown): Promise<Hasil> {
  await requireAdmin();
  const p = Penahanan.safeParse(masuk);
  if (!p.success) return galat(p.error);
  await repoPengaturan.simpan(p.data);
  segarkan();
  return { ok: true };
}

export async function simpanTemaAksi(masuk: unknown): Promise<Hasil> {
  await requireAdmin();
  const p = z.enum(["konsep3", "konsep4", "konsep5"]).safeParse(masuk);
  if (!p.success) return { ok: false, error: "Tema tidak dikenal" };
  try { await simpanTema(p.data); } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "Gagal menyimpan" }; }
  segarkan();
  return { ok: true };
}
