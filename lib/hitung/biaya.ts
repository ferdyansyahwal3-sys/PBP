/** Rumus DP, biaya makan, tagihan, refund (PRD §5.4–5.6). Tanggal dihitung sebagai milidetik UTC. */
const HARI = 86_400_000;
const ms = (d: Date | string) => (typeof d === "string" ? new Date(d) : d).getTime();

export function hitungDP(harga: number, persen: number): number {
  return Math.round((harga * persen) / 100);
}

/** Booking: DP hanya kelipatan 10 dalam opsi admin (default 30–90). */
export function dpValid(persen: number, opsi: number[]): boolean {
  return Number.isInteger(persen) && opsi.includes(persen);
}

export function tambahHari(d: Date | string, hari: number): Date {
  return new Date(ms(d) + hari * HARI);
}

export function tambahJam(d: Date | string, jam: number): Date {
  return new Date(ms(d) + jam * 3_600_000);
}

/** Batas booking = DP di-acc + maks hari (default 35). */
export function bookingBatas(mulai: Date | string, maksHari: number): Date {
  return tambahHari(mulai, maksHari);
}

/** Revisi 1 S4: biaya makan dihitung dari foto makan yang dikirim owner. 1 foto = 1 minggu, tanpa foto tidak ditagih. */
export const MAKS_FOTO_MAKAN = 5;

export function mingguDariFoto(jumlahFoto: number): number {
  return Math.min(MAKS_FOTO_MAKAN, Math.max(0, jumlahFoto));
}

export function biayaMakan(minggu: number, perMinggu: number): number {
  return minggu * perMinggu;
}

/** Tabel simulasi di halaman booking: 1..5 kali makan beserta nominalnya. */
export function simulasiBiayaMakan(perMinggu: number): { minggu: number; nominal: number }[] {
  return Array.from({ length: MAKS_FOTO_MAKAN }, (_, i) => ({ minggu: i + 1, nominal: (i + 1) * perMinggu }));
}

/** Sisa hari sampai batas (dibulatkan ke atas), 0 bila sudah lewat. */
export function sisaHari(batas: Date | string, sekarang: Date | string): number {
  return Math.max(0, Math.ceil((ms(batas) - ms(sekarang)) / HARI));
}

/** H-3: batas masih berlaku dan tinggal ≤ 3 hari. */
export function hampirJatuhTempo(batas: Date | string, sekarang: Date | string, hari = 3): boolean {
  const sisa = ms(batas) - ms(sekarang);
  return sisa > 0 && sisa <= hari * HARI;
}

/** Aturan (Ferdy 2026-11-30): DP booking HANGUS bila kedaluwarsa atau dibatalkan, tidak ada refund. PO gagal dari sisi toko: DP kembali utuh. */

export interface RincianTagihan {
  harga: number;
  dp: number;
  sisaHarga: number;
  ongkir: number;
  biayaMakan: number;
  minggu: number;
  total: number;
}

/** Total pelunasan: sisa harga + ongkir (+ biaya makan, booking saja). */
export function rincianTagihan(p: {
  tipe: "booking" | "po"; harga: number; dp: number; ongkir: number; minggu: number; perMinggu: number;
}): RincianTagihan {
  const makan = p.tipe === "booking" ? biayaMakan(p.minggu, p.perMinggu) : 0;
  const sisaHarga = Math.max(0, p.harga - p.dp);
  return { harga: p.harga, dp: p.dp, sisaHarga, ongkir: p.ongkir, biayaMakan: makan, minggu: p.tipe === "booking" ? p.minggu : 0, total: sisaHarga + p.ongkir + makan };
}
