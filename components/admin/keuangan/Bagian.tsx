import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import { persenUbah } from "@/lib/hitung/keuangan";

/** Potongan tampilan bersama Keuangan dan Laporan (server). */
export const redup = { color: "var(--d-redup)" } as const;
export const rp = (n: number) => (n < 0 ? "−" + formatRupiah(-n) : formatRupiah(n));

export function Kartu({ judul, sub, children, className = "" }: { judul: string; sub?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`d-kaca min-w-0 p-4 lg:p-5 ${className}`}>
      <h2 className="font-display text-[22px] font-semibold leading-tight">{judul}</h2>
      {sub && <p className="mt-0.5 text-[12.5px]" style={redup}>{sub}</p>}
      <div className="mt-3">{children}</div>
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
        <span className="mb-3 flex items-start justify-between gap-2">
          {ikon && <span className="d-ikon flex h-9 w-9 items-center justify-center rounded-[12px]">{ikon}</span>}
          {spark && <Spark data={spark} />}
        </span>
      )}
      <span className="block text-[12.5px]" style={redup}>{label}</span>
      <span className="tabular mt-1 block text-[18px] font-semibold leading-tight [overflow-wrap:anywhere] lg:text-[20px]">{nilai}</span>
      <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11.5px]" style={redup}>
        {banding && ubah !== null && <span className={`d-chip ${ubah > 0 ? "d-naik" : ubah < 0 ? "d-turun" : "d-netral"}`}>{ubah > 0 ? "+" : ""}{ubah}%</span>}
        {ket ?? (banding ? (ubah === null ? "periode lalu: nihil" : "vs periode lalu") : null)}
      </span>
    </>
  );
  return href
    ? <Link href={href} className="d-kaca d-kacaTautan block min-w-0 p-4">{isi}</Link>
    : <div className="d-kaca min-w-0 p-4">{isi}</div>;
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
