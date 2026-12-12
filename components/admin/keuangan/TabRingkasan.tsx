import { Coins, HandCoins, PiggyBank, RotateCcw, TrendingUp, Wallet, WalletCards } from "lucide-react";
import Link from "next/link";
import { akhirBulan, bulanDalam, labaRugi, labelBulan, type Periode } from "@/lib/hitung/keuangan";
import type { DataKeuangan } from "@/lib/repo/keuangan";
import { Angka, Kartu, rp, redup } from "./Bagian";
import { BatangMendatar, DonatBagian } from "./Interaktif";
import { Ekspor } from "./Ekspor";
import { GrafikBulanan } from "./Grafik";

const persen = (m: number | null) => (m === null ? "–" : `${(m * 100).toFixed(1).replace(".", ",")}%`);

export function TabRingkasan({ d, p, bilah }: { d: DataKeuangan; p: Periode; bilah: (ekspor: React.ReactNode) => React.ReactNode }) {
  const ke = (tab: string) => `/admin/keuangan?tab=${tab}&periode=${p.kode}${p.kode === "tanggal" ? `&dari=${p.dari}&sampai=${p.sampai}` : ""}`;
  const kini = labaRugi(d.entri, d.pengeluaran, p.dari, p.sampai);
  const lalu = labaRugi(d.entri, d.pengeluaran, p.dariLalu, p.sampaiLalu);
  const bulan = bulanDalam(p.dari, p.sampai, 6);
  const tren = bulan.map((b) => labaRugi(d.entri, d.pengeluaran, `${b}-01`, akhirBulan(b)));
  const titipan = d.titipan.reduce((a, t) => a + t.dp, 0);
  const piutang = d.titipan.reduce((a, t) => a + t.sisa, 0);
  const refund = d.refund.reduce((a, t) => a + t.nominal, 0);
  const tanpaModal = d.tanpaModal(p.dari, p.sampai);
  const beban = Object.entries(kini.beban).map(([id, nilai]) => ({ nama: d.namaKategori.get(id) ?? "Tanpa kategori", nilai })).sort((a, b) => b.nilai - a.nilai);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      {bilah(<Ekspor nama={`ringkasan-${p.dari}_${p.sampai}`} baris={[
        ["Ukuran", "Periode ini", "Periode lalu"],
        ["Omzet kotor", kini.kotor, lalu.kotor], ["Omzet bersih", kini.bersih, lalu.bersih],
        ["Laba kotor", kini.labaKotor, lalu.labaKotor], ["Laba bersih", kini.labaBersih, lalu.labaBersih],
        ["Margin", persen(kini.margin), persen(lalu.margin)],
        ["Uang titipan (saat ini)", titipan, null], ["Piutang (saat ini)", piutang, null], ["Refund belum selesai (saat ini)", refund, null],
      ]} />)}
      {tanpaModal.length > 0 && (
        <div role="status" className="d-kaca p-4 text-[14px]">
          <b className="font-semibold" style={{ color: "var(--d-merah)" }}>Modal belum diisi untuk {tanpaModal.length} ular terjual</b>
          <span style={redup}> · laba periode ini terlihat lebih besar dari yang sebenarnya.</span>
          <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">{tanpaModal.map((u) => <Link key={u.id} href={`/admin/ular/${u.id}`} className="underline">{u.nama}</Link>)}</p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 lg:gap-5 lg:grid-cols-4">
        <Angka label="Omzet kotor" nilai={rp(kini.kotor)} kini={kini.kotor} lalu={lalu.kotor} ket="harga ular + ongkir + biaya makan" ikon={<Coins size={18} aria-hidden />} spark={tren.map((t) => t.kotor)} href={ke("laba")} />
        <Angka label="Omzet bersih" nilai={rp(kini.bersih)} kini={kini.bersih} lalu={lalu.bersih} ket={`omzet kotor − ongkir ekspedisi ${rp(kini.ongkirAktual)}`} ikon={<Wallet size={18} aria-hidden />} spark={tren.map((t) => t.bersih)} href={ke("arus")} />
        <Angka label="Laba kotor" nilai={rp(kini.labaKotor)} kini={kini.labaKotor} lalu={lalu.labaKotor} ket={`omzet bersih − modal ular ${rp(kini.hpp)}`} ikon={<TrendingUp size={18} aria-hidden />} spark={tren.map((t) => t.labaKotor)} href={ke("laba")} />
        <Angka label="Laba bersih" nilai={rp(kini.labaBersih)} kini={kini.labaBersih} lalu={lalu.labaBersih} ket={`laba kotor − pengeluaran ${rp(kini.totalBeban)} · margin ${persen(kini.margin)}`} ikon={<PiggyBank size={18} aria-hidden />} spark={tren.map((t) => t.labaBersih)} href={ke("laba")} />
      </div>
      <hr className="mx-2 border-0 border-t" style={{ borderColor: "var(--d-batang)" }} />
      <div className="grid gap-3 sm:grid-cols-3 lg:gap-5">
        <Angka ringkas label="Uang titipan" nilai={rp(titipan)} ket="DP booking/PO yang masih berjalan" ikon={<HandCoins size={18} aria-hidden />} href={ke("titipan")} />
        <Angka ringkas label="Piutang" nilai={rp(piutang)} ket="sisa pelunasan booking/PO aktif" ikon={<WalletCards size={18} aria-hidden />} href={ke("titipan")} />
        <Angka ringkas label="Refund belum selesai" nilai={rp(refund)} ket={`${d.refund.length} transaksi`} ikon={<RotateCcw size={18} aria-hidden />} href={ke("titipan")} />
      </div>
      <Kartu judul="Omzet bersih vs laba bersih" sub="Per bulan">
        <GrafikBulanan jenis="garis" judul="Tren omzet bersih dan laba bersih per bulan" label={bulan.map((b) => labelBulan(b))}
          seri={[{ nama: "Omzet bersih", warna: "var(--k-1)", nilai: tren.map((t) => t.bersih) }, { nama: "Laba bersih", warna: "var(--k-2)", nilai: tren.map((t) => t.labaBersih) }]} />
      </Kartu>
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <Kartu judul="Komposisi omzet" sub={kini.dpHangus ? `Di luar DP booking hangus ${rp(kini.dpHangus)}` : "Periode ini"}>
          <DonatBagian format="rupiah" tengah={{ angka: String(d.terjual.filter((t) => t.tgl >= p.dari && t.tgl <= p.sampai).length), label: "terjual" }}
            data={[{ nama: "Harga ular", nilai: kini.penjualan }, { nama: "Ongkir", nilai: kini.ongkir }, { nama: "Biaya makan", nilai: kini.makan }]} />
        </Kartu>
        <Kartu judul="Pengeluaran per kategori" sub={`Total ${rp(kini.totalBeban)}`}>
          <BatangMendatar data={beban} format="rupiah" kosong="Belum ada pengeluaran di periode ini." />
        </Kartu>
      </div>
    </div>
  );
}
