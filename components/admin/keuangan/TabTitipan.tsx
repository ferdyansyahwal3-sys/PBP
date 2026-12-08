import { HandCoins, RotateCcw, WalletCards } from "lucide-react";
import Link from "next/link";
import { labelTanggal, tanggalWIB } from "@/lib/hitung/keuangan";
import type { DataKeuangan } from "@/lib/repo/keuangan";
import { Angka, Kartu, Tabel, rp, redup } from "./Bagian";
import { BatangMendatar, DonatBagian } from "./Interaktif";
import { Ekspor } from "./Ekspor";
import { Gulir } from "./gulir";

export function TabTitipan({ d, bilah }: { d: DataKeuangan; bilah: (ekspor: React.ReactNode) => React.ReactNode }) {
  const jumlah = (n: number[]) => n.reduce((a, x) => a + x, 0);
  const tautan = (id: string, kode: string) => <Link key="k" href={`/admin/transaksi/${id}`} className="underline">{kode}</Link>;
  const titipan = jumlah(d.titipan.map((t) => t.dp)), piutang = jumlah(d.titipan.map((t) => t.sisa)), refund = jumlah(d.refund.map((t) => t.nominal));
  const hariIni = Date.parse(tanggalWIB(new Date()));
  const tempo = d.titipan.flatMap((t) => (t.batas ? [{ ...t, hari: Math.round((Date.parse(tanggalWIB(t.batas)) - hariIni) / 86_400_000) }] : [])).sort((a, b) => a.hari - b.hari);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      {bilah(<Ekspor nama="titipan-piutang" baris={[["Bagian", "Kode", "Ular", "Pembeli", "DP diterima", "Sisa harga", "Ongkir", "Biaya makan", "Piutang", "Batas booking", "Refund"],
        ...d.titipan.map((t) => [t.tipe === "po" ? "PO aktif" : "Booking aktif", t.kode, t.ular, t.nama, t.dp, t.sisaHarga, t.ongkir, t.biayaMakan, t.sisa, t.batas ? tanggalWIB(t.batas) : null, null]),
        ...d.refund.map((t) => [`Refund belum selesai (${t.alasan})`, t.kode, t.ular, t.nama, null, null, null, null, null, null, t.nominal])]} />)}
      <div className="grid gap-3 lg:grid-cols-3 lg:gap-5">
        <Angka ringkas label="Uang titipan" nilai={rp(titipan)} ket={`${d.titipan.length} booking/PO aktif`} ikon={<HandCoins size={18} aria-hidden />} />
        <Angka ringkas label="Piutang" nilai={rp(piutang)} ket="masih harus dibayar pembeli" ikon={<WalletCards size={18} aria-hidden />} />
        <Angka ringkas label="Refund belum selesai" nilai={rp(refund)} ket={`${d.refund.length} transaksi`} ikon={<RotateCcw size={18} aria-hidden />} />
      </div>
      {d.titipan.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Kartu judul="Sudah dan belum dibayar" sub="Nilai booking dan PO aktif">
            <DonatBagian format="rupiah" tengah={{ angka: `${titipan + piutang ? Math.round((titipan / (titipan + piutang)) * 100) : 0}%`, label: "sudah masuk" }} data={[{ nama: "DP diterima", nilai: titipan }, { nama: "Piutang", nilai: piutang }]} />
          </Kartu>
          <Kartu judul="Piutang per pembeli" sub="Terbesar di atas">
            <BatangMendatar format="rupiah" kosong="Tidak ada piutang." batas={{ hp: 3, laptop: 4 }} data={[...d.titipan].sort((a, b) => b.sisa - a.sisa).map((t) => ({ nama: `${t.nama} · ${t.kode}`, nilai: t.sisa }))} />
          </Kartu>
        </div>
      )}
      {tempo.length > 0 && (
        <Kartu judul="Jatuh tempo terdekat" sub="Ketuk untuk membuka transaksi">
          <Gulir className="d-gulir flex flex-col gap-2">
            {tempo.map((t) => (
              <li key={t.id} className="shrink-0">
                <Link href={`/admin/transaksi/${t.id}`} className="d-sub tombol-tekan flex items-center justify-between gap-3 px-4 py-3 text-[14px]">
                  <span className="min-w-0"><b className="block truncate font-semibold">{t.nama} · {t.ular}</b><span className="text-[12.5px]" style={redup}>{labelTanggal(tanggalWIB(t.batas!))} · sisa {rp(t.sisa)}</span></span>
                  <span className={`d-chip ${t.hari <= 3 ? "d-turun" : t.hari <= 14 ? "d-jingga" : "d-netral"}`}>{t.hari < 0 ? "Lewat" : `H-${t.hari}`}</span>
                </Link>
              </li>
            ))}
          </Gulir>
        </Kartu>
      )}
      <Kartu judul="Booking dan PO aktif" sub={`Uang titipan ${rp(jumlah(d.titipan.map((t) => t.dp)))} · piutang ${rp(jumlah(d.titipan.map((t) => t.sisa)))}`}>
        <DaftarHp kosong="Tidak ada booking atau PO yang masih berjalan." baris={d.titipan.map((t) => ({ id: t.id, judul: `${t.nama} · ${t.ular}`, ket: `${t.kode} · DP ${rp(t.dp)}${t.batas ? ` · batas ${labelTanggal(tanggalWIB(t.batas))}` : ""}`, label: "piutang", nilai: rp(t.sisa) }))} />
        <div className="hidden lg:block print:block">
        <Tabel batas kepala={["Kode", "Ular", "Pembeli", "DP diterima", "Sisa harga", "Ongkir", "Biaya makan", "Piutang", "Batas booking"]} angka={[3, 4, 5, 6, 7]} kosong="Tidak ada booking atau PO yang masih berjalan."
          baris={d.titipan.map((t) => ({ kunci: t.id, sel: [tautan(t.id, t.kode), t.ular, t.nama, rp(t.dp), rp(t.sisaHarga), rp(t.ongkir), t.tipe === "booking" ? rp(t.biayaMakan) : "–", rp(t.sisa), t.batas ? labelTanggal(tanggalWIB(t.batas)) : "–"] }))} />
        </div>
      </Kartu>
      <Kartu judul="Refund belum selesai" sub={`Total ${rp(jumlah(d.refund.map((t) => t.nominal)))}`}>
        <DaftarHp kosong="Tidak ada refund yang tertunda." baris={d.refund.map((t) => ({ id: t.id, judul: `${t.nama} · ${t.ular}`, ket: `${t.kode} · ${t.alasan}`, label: "refund", nilai: rp(t.nominal) }))} />
        <div className="hidden lg:block print:block">
        <Tabel batas kepala={["Kode", "Ular", "Pembeli", "Alasan", "Nominal"]} angka={[4]} kosong="Tidak ada refund yang tertunda."
          baris={d.refund.map((t) => ({ kunci: t.id, sel: [tautan(t.id, t.kode), t.ular, t.nama, t.alasan, rp(t.nominal)] }))} />
        </div>
      </Kartu>
    </div>
  );
}

/** HP: satu baris per transaksi supaya angkanya tidak terpotong tabel lebar. */
function DaftarHp({ baris, kosong }: { kosong: string; baris: { id: string; judul: string; ket: string; label: string; nilai: string }[] }) {
  if (!baris.length) return <p className="text-[13.5px] lg:hidden print:hidden" style={redup}>{kosong}</p>;
  return (
    <Gulir className="d-gulir flex flex-col gap-2 lg:hidden print:hidden">
      {baris.map((b) => (
        <li key={b.id} className="shrink-0">
          <Link href={`/admin/transaksi/${b.id}`} className="d-sub tombol-tekan flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0"><b className="block text-[13.5px] font-semibold">{b.judul}</b><span className="block text-[12px]" style={redup}>{b.ket}</span></span>
            <span className="shrink-0 text-right"><span className="block text-[11px]" style={redup}>{b.label}</span><b className="tabular text-[14px] font-semibold">{b.nilai}</b></span>
          </Link>
        </li>
      ))}
    </Gulir>
  );
}
