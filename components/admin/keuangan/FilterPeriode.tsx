"use client";
import { useRouter } from "next/navigation";
import { KalenderFilter } from "@/components/transaksi/admin/KalenderFilter";
import { labelTanggal, PERIODE, type Periode } from "@/lib/hitung/keuangan";

/** Periode: dropdown rentang siap pakai + tombol tanggal berkalender seperti halaman Transaksi. `children` = tombol ekspor di sampingnya. */
export function FilterPeriode({ dasar, p, tab, children }: { dasar: string; p: Periode; tab?: string; children?: React.ReactNode }) {
  const router = useRouter();
  const query = (periode: string) => new URLSearchParams({ ...(tab ? { tab } : {}), periode }).toString();
  const khusus = p.kode === "tanggal";
  return (
    <div className="k-filter k-tanpaCetak mt-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <select value={p.kode} aria-label="Periode" onChange={(e) => router.push(`${dasar}?${query(e.target.value)}`, { scroll: false })} className="d-tombolSub h-8 rounded-pil pl-3 pr-8 text-[13px]">
          {PERIODE.filter(([k]) => k !== "tanggal").map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          {khusus && <option value="tanggal" disabled>Tanggal dipilih</option>}
        </select>
        <KalenderFilter jalur={dasar} dasar={query("tanggal")} dari={khusus ? p.dari : ""} sampai={khusus ? p.sampai : ""} />
        {children}
      </div>
      <p className="mt-2 text-[12.5px]" style={{ color: "var(--d-redup)" }}>{labelTanggal(p.dari)} – {labelTanggal(p.sampai)}</p>
    </div>
  );
}
