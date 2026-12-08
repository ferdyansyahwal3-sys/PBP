import type { Metadata } from "next";
import { CalendarCheck, Coins, Percent, Tag, ShoppingBag, Wallet } from "lucide-react";
import Link from "next/link";
import { KepalaHalaman } from "@/components/admin/KepalaHalaman";
import { Angka, DaftarHp, Kartu, Tabel, rp } from "@/components/admin/keuangan/Bagian";
import { FilterPeriode } from "@/components/admin/keuangan/FilterPeriode";
import { Ekspor } from "@/components/admin/keuangan/Ekspor";
import { BatangMendatar, DonatBagian } from "@/components/admin/keuangan/Interaktif";
import { GrafikBulanan } from "@/components/admin/keuangan/Grafik";
import { requireAdmin } from "@/lib/auth";
import { akhirBulan, bulanDalam, labaRugi, labelBulan, labelTanggal, periodeDari } from "@/lib/hitung/keuangan";
import { dataKeuangan, type BarisTerjual } from "@/lib/repo/keuangan";
import "@/components/admin/keuangan/keuangan.css";

export const metadata: Metadata = { title: "Laporan penjualan" };
const TIPE = { order: "Order", booking: "Booking", po: "PO" } as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ periode?: string; dari?: string; sampai?: string }> }) {
  await requireAdmin();
  const p = periodeDari(await searchParams);
  const d = await dataKeuangan();

  const ukur = (dari: string, sampai: string) => {
    const omzet = labaRugi(d.entri, [], dari, sampai);
    const terjual = d.terjual.filter((t) => t.tgl >= dari && t.tgl <= sampai);
    // Booking aktif di akhir periode; konversi = lunas ÷ booking yang DP-nya di-acc dalam periode.
    const aktif = d.booking.filter((b) => b.mulai <= sampai && (!b.selesai || b.selesai > sampai)).length;
    const mulai = d.booking.filter((b) => b.mulai >= dari && b.mulai <= sampai);
    return {
      omzet, terjual, aktif, booking: mulai.length, lunas: mulai.filter((b) => b.lunas).length,
      rata: terjual.length ? Math.round(terjual.reduce((a, t) => a + t.harga, 0) / terjual.length) : 0,
    };
  };
  const kini = ukur(p.dari, p.sampai), lalu = ukur(p.dariLalu, p.sampaiLalu);
  const konversi = (x: typeof kini) => (x.booking ? Math.round((x.lunas / x.booking) * 100) : null);
  const bulan = bulanDalam(p.dari, p.sampai, 6);
  const tren = bulan.map((b) => ukur(`${b}-01`, akhirBulan(b)));
  const hitungPer = (kunci: (t: BarisTerjual) => string) => {
    const m = new Map<string, number>();
    for (const t of kini.terjual) m.set(kunci(t), (m.get(kunci(t)) ?? 0) + 1);
    return [...m].map(([nama, nilai]) => ({ nama, nilai })).sort((a, b) => b.nilai - a.nilai || a.nama.localeCompare(b.nama));
  };
  /** 8 teratas, sisanya digabung. */
  const ringkas = (xs: { nama: string; nilai: number }[]) => (xs.length <= 9 ? xs : [...xs.slice(0, 8), { nama: "Lainnya", nilai: xs.slice(8).reduce((a, x) => a + x.nilai, 0) }]);

  return (
    <div className="mx-auto max-w-[1180px]">
      <KepalaHalaman>
        <h1 className="font-display text-[40px] font-semibold leading-[1.02] lg:text-[56px]">Laporan penjualan</h1>
        <p className="mt-3 text-[15px] lg:text-[16px]" style={{ color: "var(--d-redup)" }}>Apa yang laku, ke mana, dan lewat jalur apa.</p>
      </KepalaHalaman>
      <FilterPeriode dasar="/admin/laporan" p={p}>
        <Ekspor pdf nama={`penjualan-${p.dari}_${p.sampai}`} baris={[["Tanggal lunas", "Kode", "Jalur", "Ular", "Morph", "Pembeli", "Provinsi", "Harga ular", "Total"],
          ...kini.terjual.map((t) => [t.tgl, t.kode, TIPE[t.tipe], t.ular, t.morph, t.nama, t.provinsi, t.harga, t.total])]} />
      </FilterPeriode>
      <div className="mt-4 flex flex-col gap-4 lg:gap-5">
        <h1 className="k-cetakSaja font-display text-2xl font-semibold">Presiden Ball Python · Laporan penjualan {labelTanggal(p.dari)} – {labelTanggal(p.sampai)}</h1>
        <div className="grid grid-cols-2 gap-3 lg:gap-5 lg:grid-cols-3">
          <Angka label="Omzet kotor" nilai={rp(kini.omzet.kotor)} kini={kini.omzet.kotor} lalu={lalu.omzet.kotor} ikon={<Coins size={18} aria-hidden />} spark={tren.map((t) => t.omzet.kotor)} />
          <Angka label="Omzet bersih" nilai={rp(kini.omzet.bersih)} kini={kini.omzet.bersih} lalu={lalu.omzet.bersih} ikon={<Wallet size={18} aria-hidden />} spark={tren.map((t) => t.omzet.bersih)} />
          <Angka label="Jumlah terjual" nilai={String(kini.terjual.length)} kini={kini.terjual.length} lalu={lalu.terjual.length} ikon={<ShoppingBag size={18} aria-hidden />} spark={tren.map((t) => t.terjual.length)} />
          <Angka label="Rata-rata harga ular" nilai={rp(kini.rata)} kini={kini.rata} lalu={lalu.rata} ikon={<Tag size={18} aria-hidden />} spark={tren.map((t) => t.rata)} />
          <Angka label="Booking aktif" nilai={String(kini.aktif)} kini={kini.aktif} lalu={lalu.aktif} ikon={<CalendarCheck size={18} aria-hidden />} spark={tren.map((t) => t.aktif)} />
          <Angka ikon={<Percent size={18} aria-hidden />} label="Konversi booking" nilai={konversi(kini) === null ? "–" : `${konversi(kini)}%`} ket={`${kini.lunas} dari ${kini.booking} lunas · lalu ${konversi(lalu) === null ? "–" : `${konversi(lalu)}%`}`} />
        </div>
        <Kartu judul="Tren omzet" sub="Per bulan">
          <GrafikBulanan jenis="garis" judul="Tren omzet bulanan" label={bulan.map((b) => labelBulan(b))}
            seri={(() => { const t = bulan.map((b) => labaRugi(d.entri, [], `${b}-01`, akhirBulan(b))); return [{ nama: "Omzet kotor", warna: "var(--k-1)", nilai: t.map((x) => x.kotor) }, { nama: "Omzet bersih", warna: "var(--k-2)", nilai: t.map((x) => x.bersih) }]; })()} />
        </Kartu>
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Kartu judul="Penjualan per morph" sub="Jumlah ular">
            <BatangMendatar data={ringkas(hitungPer((t) => t.morph))} format="jumlah" kosong="Belum ada penjualan di periode ini." />
          </Kartu>
          <Kartu judul="Per provinsi" sub="Jumlah ular">
            <BatangMendatar data={ringkas(hitungPer((t) => t.provinsi))} format="jumlah" kosong="Belum ada penjualan di periode ini." />
          </Kartu>
        </div>
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5 xl:grid-cols-3">
          <Kartu judul="Order vs booking vs PO" sub="Transaksi lunas">
            <DonatBagian format="jumlah" tengah={{ angka: String(kini.terjual.length), label: "terjual" }}
              data={(["order", "booking", "po"] as const).map((t) => ({ nama: TIPE[t], nilai: kini.terjual.filter((x) => x.tipe === t).length }))} />
          </Kartu>
          {/* Dua kartu di bawah hanya di laptop, supaya baris donat jalur tidak terlalu lebar. */}
          <Kartu judul="Terjual per bulan" sub="Jumlah ular" className="max-lg:hidden lg:order-last lg:col-span-2 xl:order-none xl:col-span-1">
            <GrafikBulanan jenis="batang" format="jumlah" judul="Jumlah ular terjual per bulan" label={bulan.map((b) => labelBulan(b))} seri={[{ nama: "Terjual", warna: "var(--k-1)", nilai: tren.map((t) => t.terjual.length) }]} />
          </Kartu>
          <Kartu judul="Rentang harga" sub="Harga ular yang laku" className="max-lg:hidden">
            <DonatBagian format="jumlah" tengah={{ angka: String(kini.terjual.length), label: "terjual" }}
              data={[
                { nama: "< 1 juta", nilai: kini.terjual.filter((t) => t.harga < 1_000_000).length },
                { nama: "1–2 juta", nilai: kini.terjual.filter((t) => t.harga >= 1_000_000 && t.harga <= 2_000_000).length },
                { nama: "> 2 juta", nilai: kini.terjual.filter((t) => t.harga > 2_000_000).length },
              ]} />
          </Kartu>
        </div>
        <Kartu judul="Transaksi lunas">
          <DaftarHp kosong="Belum ada transaksi lunas di periode ini." baris={kini.terjual.map((t) => ({ id: t.id, judul: `${t.nama} · ${t.ular}`, ket: `${labelTanggal(t.tgl)} · ${TIPE[t.tipe]} · ${t.provinsi}`, label: t.kode, nilai: rp(t.total) }))} />
          <div className="hidden lg:block print:block">
          <Tabel batas kepala={["Tanggal", "Kode", "Jalur", "Ular", "Pembeli", "Provinsi", "Total"]} angka={[6]} kosong="Belum ada transaksi lunas di periode ini."
            baris={kini.terjual.map((t) => ({ kunci: t.id, sel: [labelTanggal(t.tgl), <Link key="k" href={`/admin/transaksi/${t.id}`} className="underline">{t.kode}</Link>, TIPE[t.tipe], t.ular, t.nama, t.provinsi, rp(t.total)] }))} />
          </div>
        </Kartu>
      </div>
    </div>
  );
}
