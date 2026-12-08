import { ArrowDownToLine, ArrowUpFromLine, Scale } from "lucide-react";
import Link from "next/link";
import { akhirBulan, bulanDalam, labelBulan, labelTanggal, type Periode } from "@/lib/hitung/keuangan";
import type { DataKeuangan } from "@/lib/repo/keuangan";
import { Angka, Kartu, rp, redup } from "./Bagian";
import { Ekspor } from "./Ekspor";
import { GrafikBulanan } from "./Grafik";
import { BatangMendatar, DonatBagian, SaringArah } from "./Interaktif";

const JENIS = { pembayaran: "Pembayaran", refund: "Refund", ongkir_aktual: "Ongkir aktual", pengeluaran: "Pengeluaran" } as const;

export function TabArusKas({ d, p, bilah }: { d: DataKeuangan; p: Periode; bilah: (ekspor: React.ReactNode) => React.ReactNode }) {
  const kas = d.kas.filter((k) => k.tgl >= p.dari && k.tgl <= p.sampai);
  const jumlah = (xs: typeof kas, arah: 1 | -1) => xs.reduce((a, k) => a + (Math.sign(k.nilai) === arah ? Math.abs(k.nilai) : 0), 0);
  const masuk = jumlah(kas, 1), keluar = jumlah(kas, -1);
  const bulan = bulanDalam(p.dari, p.sampai, 6);
  const perBulan = bulan.map((b) => d.kas.filter((k) => k.tgl >= `${b}-01` && k.tgl <= akhirBulan(b)));
  const rekening = new Map<string, number>();
  for (const k of kas) if (k.nilai > 0) rekening.set(k.rekening || "Tanpa rekening", (rekening.get(k.rekening || "Tanpa rekening") ?? 0) + k.nilai);
  const keterangan = (k: (typeof kas)[number]) => (k.kode ? `${k.kode} · ${k.keterangan}` : k.keterangan);

  const trenMasuk = perBulan.map((x) => jumlah(x, 1)), trenKeluar = perBulan.map((x) => jumlah(x, -1));
  const selisih = trenMasuk.map((m, i) => m - trenKeluar[i]);
  const akumulasi = selisih.map((_, i) => selisih.slice(0, i + 1).reduce((a, n) => a + n, 0));
  const urut = [...rekening].map(([nama, nilai]) => ({ nama, nilai })).sort((a, b) => b.nilai - a.nilai);
  const porsi = urut.length <= 3 ? urut : [...urut.slice(0, 2), { nama: "Lainnya", nilai: urut.slice(2).reduce((a, x) => a + x.nilai, 0) }];
  const keluarPer = (["pengeluaran", "ongkir_aktual", "refund"] as const).map((j) => ({ nama: JENIS[j], nilai: kas.reduce((a, k) => a + (k.jenis === j ? -k.nilai : 0), 0) })).filter((x) => x.nilai > 0).sort((a, b) => b.nilai - a.nilai);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      {bilah(<Ekspor nama={`arus-kas-${p.dari}_${p.sampai}`} baris={[["Tanggal", "Jenis", "Kode transaksi", "Keterangan / kategori", "Masuk", "Keluar", "Rekening"],
        ...kas.map((k) => [k.tgl, JENIS[k.jenis], k.kode, k.keterangan, k.nilai > 0 ? k.nilai : 0, k.nilai < 0 ? -k.nilai : 0, k.rekening])]} />)}
      <div className="grid gap-3 lg:grid-cols-3 lg:gap-5">
        <Angka ringkas label="Total masuk" nilai={rp(masuk)} ikon={<ArrowDownToLine size={18} aria-hidden />} spark={trenMasuk} />
        <Angka ringkas label="Total keluar" nilai={rp(keluar)} ikon={<ArrowUpFromLine size={18} aria-hidden />} spark={trenKeluar} />
        <Angka ringkas label="Selisih" nilai={rp(masuk - keluar)} ikon={<Scale size={18} aria-hidden />} spark={selisih} />
      </div>
      <Kartu judul="Masuk vs keluar" sub="Per bulan · ketuk legenda untuk menyembunyikan">
        <GrafikBulanan jenis="batang" judul="Uang masuk dan keluar per bulan" label={bulan.map((b) => labelBulan(b))}
          seri={[{ nama: "Masuk", warna: "var(--k-2)", nilai: trenMasuk }, { nama: "Keluar", warna: "var(--k-1)", nilai: trenKeluar }]} />
      </Kartu>
      <Kartu judul="Saldo berjalan" sub={`Akumulasi masuk dikurangi keluar sejak ${labelBulan(bulan[0], true)}`}>
        <GrafikBulanan jenis="garis" judul="Akumulasi selisih kas per bulan" label={bulan.map((b) => labelBulan(b))} seri={[{ nama: "Saldo berjalan", warna: "var(--k-2)", nilai: akumulasi }]} />
      </Kartu>
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <Kartu judul="Uang masuk per rekening" sub="Uang keluar tidak dicatat per rekening">
          {porsi.length ? <DonatBagian format="rupiah" tengah={{ angka: String(urut.length), label: "rekening" }} data={porsi} /> : <p className="text-[13.5px]" style={redup}>Belum ada uang masuk di periode ini.</p>}
        </Kartu>
        <Kartu judul="Uang keluar untuk apa" sub={`Total ${rp(keluar)}`}>
          <BatangMendatar data={keluarPer} format="rupiah" kosong="Belum ada uang keluar di periode ini." />
        </Kartu>
      </div>
      <Kartu judul="Rincian arus kas">
        <SaringArah kepala={["Tanggal", "Jenis", "Kode / kategori", "Nominal", "Rekening"]}
          baris={kas.map((k, i) => ({ kunci: `${k.tgl}-${i}`, arah: k.nilai > 0 ? "masuk" as const : "keluar" as const, sel: [
            labelTanggal(k.tgl), JENIS[k.jenis],
            k.orderId ? <Link key="l" href={`/admin/transaksi/${k.orderId}`} className="underline">{keterangan(k)}</Link> : keterangan(k),
            <span key="n" style={{ color: k.nilai > 0 ? "var(--d-hijau)" : "var(--d-merah)" }}>{k.nilai > 0 ? "+" : ""}{rp(k.nilai)}</span>,
            k.rekening ?? "–",
          ] }))} />
      </Kartu>
    </div>
  );
}
