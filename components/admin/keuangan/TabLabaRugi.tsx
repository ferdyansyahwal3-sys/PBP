import { akhirBulan, bulanDalam, geserBulan, labaRugi, labelBulan, labelTanggal, type LabaRugi, type Periode } from "@/lib/hitung/keuangan";
import type { DataKeuangan } from "@/lib/repo/keuangan";
import { Kartu, rp, redup } from "./Bagian";
import { Ekspor } from "./Ekspor";

type Baris = { label: string; nilai: (l: LabaRugi) => number | string | null; tebal?: boolean; menjorok?: boolean };

/** Laporan laba rugi bertingkat per bulan. Kolom pertama = bulan sebelum periode, sebagai pembanding. */
export function TabLabaRugi({ d, p }: { d: DataKeuangan; p: Periode }) {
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

  return (
    <div className="flex flex-col gap-3">
      <Ekspor pdf nama={`laba-rugi-${p.dari}_${p.sampai}`} baris={[["Pos", ...kolom.map((k) => k.judul)], ...baris.map((b) => [b.label, ...kolom.map((k) => b.nilai(k.data))])]} />
      <h1 className="k-cetakSaja font-display text-2xl font-semibold">Presiden Ball Python · Laporan laba rugi</h1>
      <Kartu judul="Laba rugi" sub={`${labelTanggal(p.dari)} – ${labelTanggal(p.sampai)} · kolom pertama pembanding`}>
        <div className="k-gulir d-gulir overflow-x-auto">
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
