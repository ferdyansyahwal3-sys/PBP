import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import { persenUbah } from "@/lib/hitung/keuangan";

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
  return <svg width="64" height="28" viewBox="0 0 64 28" fill="none" aria-hidden className="shrink-0"><polyline points={titik} stroke="var(--d-emas)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

/** Kartu angka; `lalu` diisi = tampilkan perbandingan dengan periode sebelumnya. `href` = kartu bisa diketuk. */
export function Angka({ label, nilai, kini, lalu, ket, ikon, spark, href }: { label: string; nilai: string; kini?: number; lalu?: number; ket?: string; ikon?: React.ReactNode; spark?: number[]; href?: string }) {
  const ubah = kini !== undefined && lalu !== undefined ? persenUbah(kini, lalu) : null;
  const banding = lalu !== undefined;
  const isi = (
    <>
      {(ikon || spark) && (
        <span className="flex items-start justify-between gap-2">
          {ikon && <span className="d-ikon flex h-9 w-9 items-center justify-center rounded-[12px] lg:h-10 lg:w-10 lg:rounded-[14px]">{ikon}</span>}
          {spark && <Spark data={spark} />}
          {href && <ArrowUpRight size={16} strokeWidth={1.6} className="hidden opacity-60 lg:block" aria-hidden />}
        </span>
      )}
      <span className="block min-w-0">
        <span className="mb-1 block text-[12px] leading-tight lg:text-[13px]" style={redup}>{label}</span>
        <span className="block text-[20px] font-semibold leading-tight [overflow-wrap:anywhere] lg:text-[26px] xl:text-[28px]">{nilai}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[12.5px]" style={redup}>
          {banding && ubah !== null && <span className={`d-chip ${ubah > 0 ? "d-naik" : ubah < 0 ? "d-turun" : "d-netral"}`}>{ubah > 0 ? "+" : ""}{ubah}%</span>}
          {ket ?? (banding ? (ubah === null ? "periode lalu: nihil" : "vs periode lalu") : null)}
        </span>
      </span>
    </>
  );
  const kelas = "d-kaca flex min-h-[136px] min-w-0 flex-col justify-between gap-3 p-3.5 lg:min-h-[148px] lg:p-5";
  return href
    ? <Link href={href} className={`${kelas} d-kacaTautan`}>{isi}</Link>
    : <div className={kelas}>{isi}</div>;
}

export function Tabel({ kepala, baris, kosong, angka = [] }: { kepala: string[]; baris: { kunci: string; sel: React.ReactNode[] }[]; kosong: string; angka?: number[] }) {
  if (!baris.length) return <p className="text-[13.5px]" style={redup}>{kosong}</p>;
  return (
    <div className="k-gulir d-gulir overflow-x-auto">
      <table className="k-tabel">
        <thead><tr>{kepala.map((k, i) => <th key={k} className={angka.includes(i) ? "k-angka" : ""}>{k}</th>)}</tr></thead>
        <tbody>{baris.map((b) => <tr key={b.kunci}>{b.sel.map((s, i) => <td key={i} className={angka.includes(i) ? "k-angka" : ""}>{s}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
