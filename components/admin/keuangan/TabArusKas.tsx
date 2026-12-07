import Link from "next/link";
import { akhirBulan, bulanDalam, labelBulan, labelTanggal, type Periode } from "@/lib/hitung/keuangan";
import type { DataKeuangan } from "@/lib/repo/keuangan";
import { Angka, Kartu, Tabel, rp } from "./Bagian";
import { Ekspor } from "./Ekspor";
import { GrafikBulanan } from "./Grafik";

const JENIS = { pembayaran: "Pembayaran", refund: "Refund", ongkir_aktual: "Ongkir aktual", pengeluaran: "Pengeluaran" } as const;

export function TabArusKas({ d, p }: { d: DataKeuangan; p: Periode }) {
  const kas = d.kas.filter((k) => k.tgl >= p.dari && k.tgl <= p.sampai);
  const jumlah = (xs: typeof kas, arah: 1 | -1) => xs.reduce((a, k) => a + (Math.sign(k.nilai) === arah ? Math.abs(k.nilai) : 0), 0);
  const masuk = jumlah(kas, 1), keluar = jumlah(kas, -1);
  const bulan = bulanDalam(p.dari, p.sampai, 6);
  const perBulan = bulan.map((b) => d.kas.filter((k) => k.tgl >= `${b}-01` && k.tgl <= akhirBulan(b)));
  const rekening = new Map<string, number>();
  for (const k of kas) if (k.nilai > 0) rekening.set(k.rekening || "Tanpa rekening", (rekening.get(k.rekening || "Tanpa rekening") ?? 0) + k.nilai);
  const keterangan = (k: (typeof kas)[number]) => (k.kode ? `${k.kode} · ${k.keterangan}` : k.keterangan);

  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      <Ekspor nama={`arus-kas-${p.dari}_${p.sampai}`} baris={[["Tanggal", "Jenis", "Kode transaksi", "Keterangan / kategori", "Masuk", "Keluar", "Rekening"],
        ...kas.map((k) => [k.tgl, JENIS[k.jenis], k.kode, k.keterangan, k.nilai > 0 ? k.nilai : 0, k.nilai < 0 ? -k.nilai : 0, k.rekening])]} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Angka label="Total masuk" nilai={rp(masuk)} />
        <Angka label="Total keluar" nilai={rp(keluar)} />
        <Angka label="Selisih" nilai={rp(masuk - keluar)} />
      </div>
      <Kartu judul="Masuk vs keluar" sub="Per bulan">
        <GrafikBulanan jenis="batang" judul="Uang masuk dan keluar per bulan" label={bulan.map((b) => labelBulan(b))}
          seri={[{ nama: "Masuk", warna: "var(--k-2)", nilai: perBulan.map((x) => jumlah(x, 1)) }, { nama: "Keluar", warna: "var(--k-1)", nilai: perBulan.map((x) => jumlah(x, -1)) }]} />
      </Kartu>
      <Kartu judul="Uang masuk per rekening" sub="Uang keluar tidak dicatat per rekening">
        <Tabel kepala={["Rekening tujuan", "Masuk"]} angka={[1]} kosong="Belum ada uang masuk di periode ini."
          baris={[...rekening].sort((a, b) => b[1] - a[1]).map(([r, n]) => ({ kunci: r, sel: [r, rp(n)] }))} />
      </Kartu>
      <Kartu judul="Rincian arus kas">
        <Tabel kepala={["Tanggal", "Jenis", "Kode / kategori", "Nominal", "Rekening"]} angka={[3]} kosong="Tidak ada uang masuk atau keluar di periode ini."
          baris={kas.map((k, i) => ({ kunci: `${k.tgl}-${i}`, sel: [
            labelTanggal(k.tgl), JENIS[k.jenis],
            k.orderId ? <Link key="l" href={`/admin/transaksi/${k.orderId}`} className="underline">{keterangan(k)}</Link> : keterangan(k),
            <span key="n" style={{ color: k.nilai > 0 ? "var(--d-hijau)" : "var(--d-merah)" }}>{k.nilai > 0 ? "+" : ""}{rp(k.nilai)}</span>,
            k.rekening ?? "–",
          ] }))} />
      </Kartu>
    </div>
  );
}
