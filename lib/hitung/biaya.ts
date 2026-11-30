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

export function mingguMaks(maksHari: number): number {
  return Math.ceil(maksHari / 7);
}

/**
 * Minggu berjalan = ceil(hari_ke / 7), min 1, maks ceil(maksHari/7). Hari ke-1 s.d. 7 = 1 minggu, hari ke-10 = 2 minggu.
 * hari_ke = hari penuh yang sudah lewat sejak `mulai` + 1.
 */
export function mingguBerjalan(mulai: Date | string, sekarang: Date | string, maksHari = 35): number {
  const lewat = Math.max(0, Math.floor((ms(sekarang) - ms(mulai)) / HARI));
  return Math.min(mingguMaks(maksHari), Math.max(1, Math.ceil((lewat + 1) / 7)));
}

export function biayaMakan(minggu: number, perMinggu: number): number {
  return minggu * perMinggu;
}

/** Tabel simulasi di halaman booking: minggu 1..N beserta nominalnya. */
export function simulasiBiayaMakan(perMinggu: number, maksHari = 35): { minggu: number; nominal: number }[] {
  return Array.from({ length: mingguMaks(maksHari) }, (_, i) => ({ minggu: i + 1, nominal: (i + 1) * perMinggu }));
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

/** Refund DP booking kedaluwarsa: max(0, DP − biaya makan berjalan) (PRD §5.5). PO gagal: DP utuh (pakai dpNominal langsung). */
export function refundKedaluwarsa(dpNominal: number, biayaMakanBerjalan: number): number {
  return Math.max(0, dpNominal - biayaMakanBerjalan);
}

/** Booking kedaluwarsa = sudah melewati batas → biaya makan berjalan = maksimum (5 minggu). */
export function biayaMakanSaatKedaluwarsa(perMinggu: number, maksHari = 35): number {
  return biayaMakan(mingguMaks(maksHari), perMinggu);
}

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
