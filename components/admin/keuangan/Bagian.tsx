import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import { persenUbah } from "@/lib/hitung/keuangan";
import { Gulir } from "./gulir";

/** Potongan tampilan bersama Keuangan dan Laporan (server). */
export const redup = { color: "var(--d-redup)" } as const;
export const rp = (n: number) => (n < 0 ? "−" + formatRupiah(-n) : formatRupiah(n));

export function Kartu({ judul, sub, children, className = "" }: { judul: string; sub?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`d-kaca flex min-w-0 flex-col p-5 ${className}`}>
      <h2 className="font-display text-[24px] font-semibold leading-tight">{judul}</h2>
      {sub && <p className="mt-1 text-[13px]" style={redup}>{sub}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Spark({ data }: { data: number[] }) {
  const maks = Math.max(...data, 0), min = Math.min(...data, 0), r = maks - min || 1;
  const titik = data.map((v, i) => `${(i / Math.max(data.length - 1, 1)) * 60 + 2},${24 - ((v - min) / r) * 20}`).join(" ");
  return <svg viewBox="0 0 64 28" fill="none" aria-hidden className="h-[22px] w-[50px] shrink-0 lg:h-7 lg:w-16 lg:min-w-0 lg:shrink"><polyline points={titik} stroke="var(--d-emas)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

/** Kartu angka; `lalu` diisi = tampilkan perbandingan dengan periode sebelumnya. `href` = kartu bisa diketuk. */
export function Angka({ label, nilai, kini, lalu, ket, ikon, spark, href, ringkas, poin }: { poin?: number | null; ringkas?: boolean; label: string; nilai: string; kini?: number; lalu?: number; ket?: string; ikon?: React.ReactNode; spark?: number[]; href?: string }) {
  const ubah = kini !== undefined && lalu !== undefined ? persenUbah(kini, lalu) : null;
  const banding = lalu !== undefined;
  const beda = poin ?? ubah; // `poin` = selisih untuk angka yang sudah persen (margin)
  const chip = (banding || poin !== undefined) && beda !== null ? <span className={`d-chip max-lg:!px-1.5 max-lg:!py-0 max-lg:!text-[9.5px] max-lg:!leading-4 ${beda > 0 ? "d-naik" : beda < 0 ? "d-turun" : "d-netral"}`}>{beda > 0 ? "+" : ""}{String(beda).replace(".", ",")}{poin !== undefined ? " poin" : "%"}</span> : null;
  const isi = (
    <>
      {(ikon || spark) && (
        <span className={`flex items-start justify-between gap-2 ${ringkas ? "max-lg:contents" : ""}`}>
          {ikon && <span className="d-ikon flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] [&>svg]:h-4 [&>svg]:w-4 lg:[&>svg]:h-[18px] lg:[&>svg]:w-[18px] lg:h-10 lg:w-10 lg:rounded-[14px]">{ikon}</span>}
          {chip && <span className="mr-auto hidden h-10 shrink-0 items-center lg:flex">{chip}</span>}
          {spark && <span className={ringkas ? "flex max-lg:order-last max-lg:ml-auto max-lg:mr-3 lg:min-w-0" : "flex min-w-0 lg:hidden xl:flex"}><Spark data={spark} /></span>}
          {href && <ArrowUpRight size={16} strokeWidth={1.6} className="hidden shrink-0 opacity-60 xl:block" aria-hidden />}
        </span>
      )}
      <span className="flex min-w-0 flex-col items-start gap-1.5 lg:gap-2">
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="text-[11.5px] leading-tight lg:text-[13px]" style={redup}>{label}</span>
          {ringkas && chip && <span className="flex lg:hidden">{chip}</span>}
        </span>
        <span className="block text-[clamp(14px,4.4vw,19px)] font-semibold leading-tight [overflow-wrap:anywhere] lg:text-[17px] xl:text-[26px] 2xl:text-[28px]">{nilai}</span>
        {chip && <span className={ringkas ? "hidden" : "flex lg:hidden"}>{chip}</span>}
        {(ket || banding) && <span className="block text-[11px] leading-snug lg:text-[12.5px]" style={redup}>{ket ?? (ubah === null ? "periode lalu: nihil" : "vs periode lalu")}</span>}
      </span>
    </>
  );
  const kelas = "d-kaca flex min-w-0 flex-col justify-start gap-2.5 p-3 lg:justify-between lg:min-h-[148px] lg:gap-3 lg:p-5";
  // `ringkas`: di HP ikon di kiri dan angka di kanan, supaya kartu selebar layar tidak terasa kosong.
  const susun = ringkas ? "max-lg:flex-row max-lg:items-center max-lg:gap-3" : "";
  return href
    ? <Link href={href} className={`${kelas} ${susun} d-kacaTautan`}>{isi}</Link>
    : <div className={`${kelas} ${susun}`}>{isi}</div>;
}

/** HP: satu baris per transaksi (3 terlihat, sisanya digulir) supaya angkanya tidak terpotong tabel lebar. */
export function DaftarHp({ baris, kosong }: { kosong: string; baris: { id: string; judul: string; ket: string; label: string; nilai: string }[] }) {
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

export function Tabel({ kepala, baris, kosong, angka = [], batas }: { batas?: boolean; kepala: string[]; baris: { kunci: string; sel: React.ReactNode[] }[]; kosong: string; angka?: number[] }) {
  if (!baris.length) return <p className="text-[13.5px]" style={redup}>{kosong}</p>;
  return (
    <Gulir tag="div" hp={batas ? 3 : 0} laptop={batas ? 4 : 0} className={`k-gulir d-gulir overflow-x-auto ${batas ? "k-batas" : ""}`}>
      <table className="k-tabel">
        <thead><tr>{kepala.map((k, i) => <th key={k} className={angka.includes(i) ? "k-angka" : ""}>{k}</th>)}</tr></thead>
        <tbody>{baris.map((b) => <tr key={b.kunci}>{b.sel.map((s, i) => <td key={i} className={angka.includes(i) ? "k-angka" : ""}>{s}</td>)}</tr>)}</tbody>
      </table>
    </Gulir>
  );
}
