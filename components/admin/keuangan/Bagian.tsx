import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import { persenUbah, PERIODE, labelTanggal, type Periode } from "@/lib/hitung/keuangan";

/** Potongan tampilan bersama Keuangan dan Laporan (server). */
export const redup = { color: "var(--d-redup)" } as const;
export const isian = "h-10 rounded-pil border border-sand bg-putih-hangat px-3 text-[13.5px]";
export const rp = (n: number) => (n < 0 ? "−" + formatRupiah(-n) : formatRupiah(n));

export function FilterPeriode({ dasar, p, tab }: { dasar: string; p: Periode; tab?: string }) {
  const ke = (kode: string) => `${dasar}?${new URLSearchParams({ ...(tab ? { tab } : {}), periode: kode, ...(kode === "tanggal" ? { dari: p.dari, sampai: p.sampai } : {}) })}`;
  return (
    <div className="k-tanpaCetak mt-4">
      <div className="noscroll flex gap-1.5 overflow-x-auto" role="group" aria-label="Periode">
        {PERIODE.map(([kode, label]) => (
          <Link key={kode} href={ke(kode)} scroll={false} aria-current={p.kode === kode ? "true" : undefined} className={`flex h-9 shrink-0 items-center rounded-pil px-3.5 text-[13px] ${p.kode === kode ? "d-tombolEmas font-semibold" : "d-tombolSub"}`}>{label}</Link>
        ))}
      </div>
      {p.kode === "tanggal" && (
        <form key={p.dari + p.sampai} action={dasar} className="mt-2.5 flex flex-wrap items-center gap-2">
          {tab && <input type="hidden" name="tab" value={tab} />}
          <input type="hidden" name="periode" value="tanggal" />
          <input type="date" name="dari" required defaultValue={p.dari} aria-label="Dari tanggal" className={isian} />
          <span className="text-[13px]" style={redup}>sampai</span>
          <input type="date" name="sampai" required defaultValue={p.sampai} aria-label="Sampai tanggal" className={isian} />
          <button className="d-tombolEmas tombol-tekan h-10 rounded-pil px-4 text-[13.5px] font-semibold">Terapkan</button>
        </form>
      )}
      <p className="mt-2 text-[12.5px]" style={redup}>{labelTanggal(p.dari)} – {labelTanggal(p.sampai)}</p>
    </div>
  );
}

export function Kartu({ judul, sub, children, className = "" }: { judul: string; sub?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`d-kaca min-w-0 p-4 lg:p-5 ${className}`}>
      <h2 className="font-display text-[22px] font-semibold leading-tight">{judul}</h2>
      {sub && <p className="mt-0.5 text-[12.5px]" style={redup}>{sub}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** Kartu angka; `lalu` diisi = tampilkan perbandingan dengan periode sebelumnya. */
export function Angka({ label, nilai, kini, lalu, ket }: { label: string; nilai: string; kini?: number; lalu?: number; ket?: string }) {
  const ubah = kini !== undefined && lalu !== undefined ? persenUbah(kini, lalu) : null;
  const banding = lalu !== undefined;
  return (
    <div className="d-kaca min-w-0 p-4">
      <p className="text-[12.5px]" style={redup}>{label}</p>
      <p className="tabular mt-1 text-[18px] font-semibold leading-tight [overflow-wrap:anywhere] lg:text-[20px]">{nilai}</p>
      <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11.5px]" style={redup}>
        {banding && ubah !== null && <span className={`d-chip ${ubah > 0 ? "d-naik" : ubah < 0 ? "d-turun" : "d-netral"}`}>{ubah > 0 ? "+" : ""}{ubah}%</span>}
        {ket ?? (banding ? (ubah === null ? "periode lalu: nihil" : "vs periode lalu") : null)}
      </p>
    </div>
  );
}

/** Batang mendatar dengan nama dan angka tertulis langsung (satu seri, tidak perlu legenda). */
export function BatangMendatar({ data, format, kosong }: { data: { nama: string; nilai: number }[]; format: "rupiah" | "jumlah"; kosong: string }) {
  if (!data.length) return <p className="text-[13.5px]" style={redup}>{kosong}</p>;
  const maks = Math.max(...data.map((d) => d.nilai), 1);
  return (
    <ul className="flex flex-col gap-2.5">
      {data.map((d) => (
        <li key={d.nama} className="text-[13.5px]">
          <span className="flex justify-between gap-3"><span className="min-w-0 truncate">{d.nama}</span><b className="tabular shrink-0 font-semibold">{format === "rupiah" ? rp(d.nilai) : d.nilai}</b></span>
          <span className="mt-1 block h-2 rounded-full" style={{ background: "var(--d-trek)" }} aria-hidden>
            <span className="block h-2 rounded-full" style={{ width: `${Math.max((d.nilai / maks) * 100, 2)}%`, background: "var(--k-1)" }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Donat komposisi (maks 3 bagian); angka dan persen ditulis di legenda. */
export function DonatBagian({ data, tengah, format }: { data: { nama: string; nilai: number }[]; tengah: { angka: string; label: string }; format: "rupiah" | "jumlah" }) {
  const total = data.reduce((a, d) => a + Math.max(d.nilai, 0), 0);
  const R = 42, K = 2 * Math.PI * R;
  const warna = ["var(--k-1)", "var(--k-2)", "var(--k-3)"];
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative h-[132px] w-[132px] shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--d-trek)" strokeWidth="12" />
          {total > 0 && data.map((d, i) => d.nilai > 0 && (
            <circle key={d.nama} cx="60" cy="60" r={R} fill="none" stroke={warna[i]} strokeWidth="12" strokeDasharray={`${Math.max((d.nilai / total) * K - 2, 0.5)} ${K}`} strokeDashoffset={-(data.slice(0, i).reduce((a, x) => a + Math.max(x.nilai, 0), 0) / total) * K} />
          ))}
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[18px] font-semibold leading-none">{tengah.angka}</span>
          <span className="mt-1 text-[11px]" style={redup}>{tengah.label}</span>
        </span>
      </div>
      <ul className="min-w-[170px] flex-1 text-[13.5px]">
        {data.map((d, i) => (
          <li key={d.nama} className="flex items-center justify-between gap-3 py-1">
            <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: warna[i] }} aria-hidden />{d.nama}</span>
            <span className="tabular shrink-0 font-semibold">{format === "rupiah" ? rp(d.nilai) : d.nilai} <span className="font-normal" style={redup}>{total ? Math.round((Math.max(d.nilai, 0) / total) * 100) : 0}%</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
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
