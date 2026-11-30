import type { HasilTransisi, Order, Payment } from "./types";
import type { RincianTagihan } from "./biaya";

/** Mesin transisi murni (PRD §5.2–5.6). Mengembalikan patch + event; penyimpanan di repo (mock/Supabase). */
export interface Konteks {
  sekarang: Date;
  tahanJam: number;
  bookingMaksHari: number;
}

const iso = (d: Date) => d.toISOString();
const NAMA_BAYAR = { penuh: "Pembayaran", dp: "DP", pelunasan: "Pelunasan" } as const;

export function buktiMasuk(p: Pick<Payment, "jenis">): HasilTransisi {
  return { order: { status: "menunggu_konfirmasi" }, events: [{ jenis: "bukti_masuk", catatan: `Bukti ${NAMA_BAYAR[p.jenis].toLowerCase()} diterima, menunggu konfirmasi` }] };
}

export function acc(o: Pick<Order, "tipe">, p: Pick<Payment, "jenis">, ctx: Konteks, bookingBatasFn: (mulai: Date, maks: number) => Date): HasilTransisi {
  const order: Partial<Order> = { status: "dibayar" };
  if (p.jenis === "dp" && o.tipe === "booking") {
    order.booking_mulai = iso(ctx.sekarang);
    order.booking_batas = iso(bookingBatasFn(ctx.sekarang, ctx.bookingMaksHari));
  }
  return { order, events: [{ jenis: "acc", catatan: `${NAMA_BAYAR[p.jenis]} dikonfirmasi` }] };
}

/** Tolak bukti: DP/penuh → kembali menunggu pembayaran dengan batas baru; pelunasan → tetap Dibayar (DP sah). */
export function tolak(p: Pick<Payment, "jenis">, alasan: string, ctx: Konteks, tambahJamFn: (d: Date, j: number) => Date): HasilTransisi {
  const order: Partial<Order> = p.jenis === "pelunasan"
    ? { status: "dibayar" }
    : { status: "menunggu_pembayaran", batas_bayar: iso(tambahJamFn(ctx.sekarang, ctx.tahanJam)) };
  return { order, events: [{ jenis: "ditolak", catatan: alasan }] };
}

export const dikemas = (): HasilTransisi => ({ order: { status: "dikemas" }, events: [{ jenis: "dikemas", catatan: "Pesanan sedang dikemas" }] });

export function kirim(p: { kurir: string; resi: string; ongkirAktual: number | null }): HasilTransisi {
  return {
    order: { status: "dikirim", kurir: p.kurir, no_resi: p.resi, ongkir_aktual: p.ongkirAktual },
    events: [{ jenis: "dikirim", catatan: `${p.kurir} · resi ${p.resi}` }],
  };
}

export const selesai = (): HasilTransisi => ({ order: { status: "selesai" }, events: [{ jenis: "selesai", catatan: "Pesanan selesai" }] });

export const batal = (catatan: string): HasilTransisi => ({ order: { status: "batal" }, events: [{ jenis: "batal", catatan }] });

export const kedaluwarsa = (alasan: string): HasilTransisi => ({ order: { status: "kedaluwarsa" }, events: [{ jenis: "kedaluwarsa", catatan: alasan }] });

export function retur(p: { alasan: string; nominal: number }, ctx: Konteks): HasilTransisi {
  return {
    order: { status: "retur", retur_alasan: p.alasan, retur_pada: iso(ctx.sekarang), refund_nominal: p.nominal },
    events: [{ jenis: "retur", catatan: p.alasan }],
  };
}

export function refundSelesai(nominal: number, ctx: Konteks): HasilTransisi {
  return { order: { refund_nominal: nominal, refund_pada: iso(ctx.sekarang) }, events: [{ jenis: "refund", catatan: `Refund Rp${nominal.toLocaleString("id-ID")} ditandai sudah dikirim` }] };
}

export const kembaliKatalog = (): HasilTransisi => ({ order: { kembali_ke_katalog: true }, events: [] });

/** Link tagihan: membekukan ongkir (berat+tarif terbaru) dan biaya makan; token lama otomatis mati. */
export function buatTagihan(p: { token: string; beratGram: number; tarif: number; rincian: RincianTagihan }, ctx: Konteks): HasilTransisi {
  return {
    order: {
      token_tagihan: p.token, token_tagihan_dibuat: iso(ctx.sekarang),
      berat_gram_snapshot: p.beratGram, tarif_snapshot: p.tarif, ongkir: p.rincian.ongkir,
      biaya_makan: p.rincian.biayaMakan, total: p.rincian.harga + p.rincian.ongkir + p.rincian.biayaMakan,
    },
    events: [{ jenis: "tagihan", catatan: "Link tagihan pelunasan dibuat" }],
  };
}
