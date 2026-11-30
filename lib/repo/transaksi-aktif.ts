import "server-only";
import type { TransaksiAktif } from "../status";

/**
 * TITIK SAMBUNG transaksi → status ular (PRD §5.1). Repository ular memanggil ini untuk menghitung
 * Dibooking / PO·Dipesan / Diproses / Sold lewat `hitungStatusUlar`.
 * Fase 1: belum ada transaksi → kosong. Kelompok "Transaksi" (Fase 2–3) MENGGANTI isi berkas ini
 * (mock: baca dari penyimpan transaksi; Supabase: query orders + payments) dan tidak perlu menyentuh berkas lain.
 */
export async function ambilTransaksiAktif(): Promise<Map<string, TransaksiAktif[]>> {
  return new Map(); // snake_id → transaksi
}
