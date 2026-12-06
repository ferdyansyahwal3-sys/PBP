import { ArrowUpRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { s } from "./estetika";

export type Delta = { teks: string; arah: "naik" | "turun" | "netral" };

/** Kartu angka: ikon, label, angka sans besar, chip delta, dan visual kecil (sparkline atau batang) di kanan bawah. */
export function KartuAngka({ label, nilai, ket, href, ikon: Ikon, delta, spark, batang, lebar = false }: {
  label: string; nilai: string; ket?: string; href: string; ikon: LucideIcon; delta?: Delta; spark?: number[]; batang?: number; lebar?: boolean;
}) {
  return (
    <Link href={href} className={`${s.kaca} ${s.kacaTautan} group flex min-h-[136px] flex-col justify-start gap-4 lg:justify-between p-3.5 lg:min-h-[148px] lg:gap-3 lg:p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emas ${lebar ? "order-first col-span-3 min-h-[140px] p-4 lg:order-last lg:col-span-1" : ""}`}>
      <span className="flex items-start justify-between gap-2">
        <span className={`${s.ikon} flex h-9 w-9 items-center justify-center rounded-[12px] lg:h-10 lg:w-10 lg:rounded-[14px]`}><Ikon size={19} strokeWidth={1.6} aria-hidden /></span>
        {spark && <Spark data={spark} />}
        <span className="flex items-center gap-1.5">
          {delta && <span className={`${s.chip} ${s[delta.arah]} ${lebar ? "" : "hidden lg:inline-flex"}`}>{delta.teks}</span>}
          <ArrowUpRight size={16} strokeWidth={1.6} className="hidden opacity-60 lg:block transition-opacity group-hover:opacity-100" aria-hidden />
        </span>
      </span>
      <span className="flex items-end justify-between gap-3">
        <span className="min-w-0">
          <span className="mb-1 block min-h-[2.4em] text-[12px] leading-tight lg:min-h-0 lg:text-[13px]" style={{ color: "var(--d-redup)" }}>{label}</span>
          <span className={`block font-semibold leading-tight ${lebar ? "text-[30px] lg:text-[26px] xl:text-[28px]" : "text-[26px] lg:text-[32px]"}`}>{nilai}</span>
          {ket && <span className={`mt-0.5 text-[12.5px] ${lebar ? "block" : "hidden lg:block"}`} style={{ color: "var(--d-redup)" }}>{ket}</span>}
          {batang !== undefined && <span className="mt-2 block h-1.5 w-full overflow-hidden rounded-full bg-[var(--d-trek)]" aria-hidden><span className="block h-full rounded-full" style={{ width: `${Math.round(batang * 100)}%`, background: "var(--d-emas)" }} /></span>}
        </span>
      </span>
    </Link>
  );
}

function Spark({ data }: { data: number[] }) {
  const maks = Math.max(...data, 1);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 64},${26 - (v / maks) * 22}`).join(" ");
  return (
    <svg width="64" height="30" viewBox="0 0 64 30" fill="none" aria-hidden className="mx-auto shrink-0">
      <polyline points={pts} stroke="var(--d-emas)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
