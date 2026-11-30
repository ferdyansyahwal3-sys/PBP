import "server-only";
import { ringkasAktif } from "../hitung/status";
import type { Payment } from "../hitung/types";
import type { TransaksiAktif } from "../status";
import { penyimpan } from "./penyimpan";

/**
 * TITIK SAMBUNG transaksi → status ular (PRD §5.1). Diisi kelompok A (Transaksi).
 * Status tiap order dihitung oleh `statusOrder` (lib/hitung/status.ts), lalu diringkas ke bentuk `hitungStatusUlar`.
 * Tidak mengimpor repo ular (hindari impor melingkar).
 */
export async function ambilTransaksiAktif(): Promise<Map<string, TransaksiAktif[]>> {
  const [orders, payments] = await Promise.all([penyimpan.semuaOrder(), penyimpan.semuaPayment()]);
  const per = new Map<string, Payment[]>();
  for (const p of payments) per.set(p.order_id, [...(per.get(p.order_id) ?? []), p]);
  const sekarang = new Date();
  const hasil = new Map<string, TransaksiAktif[]>();
  for (const o of orders) {
    const r = ringkasAktif(o, per.get(o.id) ?? [], sekarang);
    if (r) hasil.set(o.snake_id, [...(hasil.get(o.snake_id) ?? []), r]);
  }
  return hasil;
}

/** Dipakai hapus ular: ular yang pernah punya transaksi hanya boleh disembunyikan (PRD §5.1). */
export async function snakeAdaTransaksi(snakeId: string): Promise<boolean> {
  return (await penyimpan.semuaOrder()).some((o) => o.snake_id === snakeId);
}
