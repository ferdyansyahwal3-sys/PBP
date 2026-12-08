import { Percent, PiggyBank, TrendingUp, Wallet } from "lucide-react";
import { akhirBulan, bulanDalam, geserBulan, labaRugi, labelBulan, labelTanggal, type LabaRugi, type Periode } from "@/lib/hitung/keuangan";
import type { DataKeuangan } from "@/lib/repo/keuangan";
import { Angka, Kartu, rp, redup } from "./Bagian";
import { GrafikBulanan } from "./Grafik";
import { BagiOmzet } from "./Interaktif";
import { Ekspor } from "./Ekspor";

type Baris = { label: string; nilai: (l: LabaRugi) => number | string | null; tebal?: boolean; menjorok?: boolean };

/** Laporan laba rugi bertingkat per bulan. Kolom pertama = bulan sebelum periode, sebagai pembanding. */
export function TabLabaRugi({ d, p, bilah }: { d: DataKeuangan; p: Periode; bilah: (ekspor: React.ReactNode) => React.ReactNode }) {
  const bulan = bulanDalam(p.dari, p.sampai);
  const sebelum = geserBulan(bulan[0], -1);
  const maks = (a: string, b: string) => (a > b ? a : b), min = (a: string, b: string) => (a < b ? a : b);
  const hitung = (dari: string, sampai: string) => labaRugi(d.entri, d.pengeluaran, dari, sampai);
  const kolom = [
    { judul: labelBulan(sebelum, true), data: hitung(`${sebelum}-01`, akhirBulan(sebelum)) },
    ...bulan.map((b) => ({ judul: labelBulan(b, true), data: hitung(maks(p.dari, `${b}-01`), min(p.sampai, akhirBulan(b))) })),
    ...(bulan.length > 1 ? [{ judul: "Total periode", data: hitung(p.dari, p.sampai) }] : []),
  ];
  const kategori = [...new Set(kolom.flatMap((k) => Object.keys(k.data.beban)))].sort((a, b) => (d.namaKategori.get(a) ?? "").localeCompare(d.namaKategori.get(b) ?? ""));
  const minus = (n: number) => (n ? -n : 0);
  const baris: Baris[] = [
    { label: "Penjualan ular", nilai: (l) => l.penjualan, menjorok: true },
    { label: "Biaya makan", nilai: (l) => l.makan, menjorok: true },
    { label: "Ongkir ditagih", nilai: (l) => l.ongkir, menjorok: true },
    { label: "DP booking hangus", nilai: (l) => l.dpHangus, menjorok: true },
    { label: "Potongan retur / refund", nilai: (l) => l.retur, menjorok: true },
    { label: "Omzet kotor", nilai: (l) => l.kotor, tebal: true },
    { label: "Ongkir aktual", nilai: (l) => minus(l.ongkirAktual), menjorok: true },
    { label: "Omzet bersih", nilai: (l) => l.bersih, tebal: true },
    { label: "Modal ular terjual (HPP)", nilai: (l) => minus(l.hpp), menjorok: true },
    { label: "Laba kotor", nilai: (l) => l.labaKotor, tebal: true },
    ...kategori.map((id): Baris => ({ label: `Beban: ${d.namaKategori.get(id) ?? "Tanpa kategori"}`, nilai: (l) => minus(l.beban[id] ?? 0), menjorok: true })),
    { label: "Total beban operasional", nilai: (l) => minus(l.totalBeban), menjorok: !kategori.length },
    { label: "Laba bersih", nilai: (l) => l.labaBersih, tebal: true },
    { label: "Margin", nilai: (l) => (l.margin === null ? "–" : `${(l.margin * 100).toFixed(1).replace(".", ",")}%`) },
  ];

  const kini = hitung(p.dari, p.sampai), lalu = hitung(p.dariLalu, p.sampaiLalu);
  const grafik = bulanDalam(p.dari, p.sampai, 6);
  const tren = grafik.map((b) => hitung(`${b}-01`, akhirBulan(b)));
  const margin = (m: number | null) => (m === null ? "–" : `${(m * 100).toFixed(1).replace(".", ",")}%`);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      {bilah(<Ekspor pdf nama={`laba-rugi-${p.dari}_${p.sampai}`} baris={[["Pos", ...kolom.map((k) => k.judul)], ...baris.map((b) => [b.label, ...kolom.map((k) => b.nilai(k.data))])]} />)}
      <h1 className="k-cetakSaja font-display text-2xl font-semibold">Presiden Ball Python · Laporan laba rugi · {labelTanggal(p.dari)} – {labelTanggal(p.sampai)}</h1>
      <div className="k-tanpaCetak flex flex-col gap-4 lg:gap-5">
        <div className="grid grid-cols-2 gap-3 lg:gap-5 lg:grid-cols-4">
          <Angka label="Omzet bersih" nilai={rp(kini.bersih)} kini={kini.bersih} lalu={lalu.bersih} ikon={<Wallet size={18} aria-hidden />} spark={tren.map((t) => t.bersih)} />
          <Angka label="Laba kotor" nilai={rp(kini.labaKotor)} kini={kini.labaKotor} lalu={lalu.labaKotor} ikon={<TrendingUp size={18} aria-hidden />} spark={tren.map((t) => t.labaKotor)} />
          <Angka label="Laba bersih" nilai={rp(kini.labaBersih)} kini={kini.labaBersih} lalu={lalu.labaBersih} ikon={<PiggyBank size={18} aria-hidden />} spark={tren.map((t) => t.labaBersih)} />
          <Angka label="Margin" nilai={margin(kini.margin)} poin={kini.margin === null || lalu.margin === null ? null : Math.round((kini.margin - lalu.margin) * 1000) / 10} spark={tren.map((t) => t.margin ?? 0)} ket={`periode lalu ${margin(lalu.margin)}`} ikon={<Percent size={18} aria-hidden />} />
        </div>
        <Kartu judul="Dari omzet ke laba" sub="Uang penjualan terpakai untuk apa, dan sisanya">
          <BagiOmzet omzet={kini.kotor} laba={kini.labaBersih} potongan={[
            { nama: "Modal ular", nilai: kini.hpp, warna: "var(--k-3)" },
            { nama: "Biaya operasional", nilai: kini.totalBeban, warna: "var(--k-2)" },
            { nama: "Ongkir ke kurir", nilai: kini.ongkirAktual, warna: "var(--d-redup)" },
          ]} />
        </Kartu>
        <Kartu judul="Laba vs beban" sub="Per bulan · ketuk legenda untuk menyembunyikan">
          <GrafikBulanan jenis="batang" judul="Laba kotor, beban, dan laba bersih per bulan" label={grafik.map((b) => labelBulan(b))}
            seri={[{ nama: "Laba kotor", warna: "var(--k-2)", nilai: tren.map((t) => t.labaKotor) }, { nama: "Beban", warna: "var(--k-1)", nilai: tren.map((t) => t.totalBeban) }, { nama: "Laba bersih", warna: "var(--k-3)", nilai: tren.map((t) => t.labaBersih) }]} />
        </Kartu>
      </div>
      <Kartu judul="Laba rugi" sub="Rincian per pos">
        {/* HP: hanya total periode terpilih (mengikuti filter di atas), supaya angkanya tidak terpotong. */}
        <dl className="text-[13px] lg:hidden print:hidden">
          {baris.map((b) => { const v = b.nilai(kolom[kolom.length - 1].data); return (
            <div key={b.label} className={`flex items-baseline justify-between gap-3 border-b py-2.5 ${b.tebal ? "font-semibold" : ""}`} style={{ borderColor: "var(--d-batang)" }}>
              <dt className={`min-w-0 ${b.menjorok ? "pl-3" : ""}`}>{b.label}</dt>
              <dd className="tabular shrink-0 text-right">{typeof v === "number" ? rp(v) : v}</dd>
            </div>
          ); })}
        </dl>
        <div className="k-gulir d-gulir hidden overflow-x-auto lg:block print:block">
          <table className="k-tabel">
            <thead><tr><th className="k-lekat">Pos</th>{kolom.map((k) => <th key={k.judul} className="k-angka">{k.judul}</th>)}</tr></thead>
            <tbody>
              {baris.map((b) => (
                <tr key={b.label} className={b.tebal ? "font-semibold" : ""}>
                  <td className="k-lekat" style={b.menjorok ? { paddingLeft: 22 } : undefined}>{b.label}</td>
                  {kolom.map((k) => { const v = b.nilai(k.data); return <td key={k.judul} className="k-angka" style={v === 0 ? redup : undefined}>{typeof v === "number" ? rp(v) : v}</td>; })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Kartu>
    </div>
  );
}
