import Link from "next/link";
import { labelTanggal, tanggalWIB } from "@/lib/hitung/keuangan";
import type { DataKeuangan } from "@/lib/repo/keuangan";
import { Kartu, Tabel, rp } from "./Bagian";
import { Ekspor } from "./Ekspor";

export function TabTitipan({ d }: { d: DataKeuangan }) {
  const jumlah = (n: number[]) => n.reduce((a, x) => a + x, 0);
  const tautan = (id: string, kode: string) => <Link key="k" href={`/admin/transaksi/${id}`} className="underline">{kode}</Link>;
  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      <Ekspor nama="titipan-piutang" baris={[["Bagian", "Kode", "Ular", "Pembeli", "DP diterima", "Sisa harga", "Ongkir", "Biaya makan", "Piutang", "Batas booking", "Refund"],
        ...d.titipan.map((t) => [t.tipe === "po" ? "PO aktif" : "Booking aktif", t.kode, t.ular, t.nama, t.dp, t.sisaHarga, t.ongkir, t.biayaMakan, t.sisa, t.batas ? tanggalWIB(t.batas) : null, null]),
        ...d.refund.map((t) => [`Refund belum selesai (${t.alasan})`, t.kode, t.ular, t.nama, null, null, null, null, null, null, t.nominal])]} />
      <Kartu judul="Booking dan PO aktif" sub={`Uang titipan ${rp(jumlah(d.titipan.map((t) => t.dp)))} · piutang ${rp(jumlah(d.titipan.map((t) => t.sisa)))}`}>
        <Tabel kepala={["Kode", "Ular", "Pembeli", "DP diterima", "Sisa harga", "Ongkir", "Biaya makan", "Piutang", "Batas booking"]} angka={[3, 4, 5, 6, 7]} kosong="Tidak ada booking atau PO yang masih berjalan."
          baris={d.titipan.map((t) => ({ kunci: t.id, sel: [tautan(t.id, t.kode), t.ular, t.nama, rp(t.dp), rp(t.sisaHarga), rp(t.ongkir), t.tipe === "booking" ? rp(t.biayaMakan) : "–", rp(t.sisa), t.batas ? labelTanggal(tanggalWIB(t.batas)) : "–"] }))} />
      </Kartu>
      <Kartu judul="Refund belum selesai" sub={`Total ${rp(jumlah(d.refund.map((t) => t.nominal)))}`}>
        <Tabel kepala={["Kode", "Ular", "Pembeli", "Alasan", "Nominal"]} angka={[4]} kosong="Tidak ada refund yang tertunda."
          baris={d.refund.map((t) => ({ kunci: t.id, sel: [tautan(t.id, t.kode), t.ular, t.nama, t.alasan, rp(t.nominal)] }))} />
      </Kartu>
    </div>
  );
}
