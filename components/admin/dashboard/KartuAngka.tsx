import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

/** Kartu angka dashboard (DESIGN §3.15): putih-hangat, border sand, radius 22, label 13px, angka Cormorant 40px. */
export function KartuAngka({ label, nilai, ket, href, lebar = false }: { label: string; nilai: string; ket?: string; href: string; lebar?: boolean }) {
  return (
    <Link href={href} className={`group flex min-h-[132px] flex-col justify-between rounded-[22px] border border-sand bg-putih-hangat p-5 transition-colors hover:bg-linen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mocha-900 ${lebar ? "col-span-2 lg:col-span-1" : ""}`}>
      <span className="flex items-start justify-between gap-2 text-[13px] text-mocha-700">{label}<ArrowUpRight size={16} strokeWidth={1.6} aria-hidden /></span>
      <span>
        <span style={{ fontFeatureSettings: '"lnum", "tnum"' }} className={`block font-display font-semibold leading-none ${lebar ? "text-[34px] lg:text-[32px] xl:text-[36px]" : "text-[40px]"}`}>{nilai}</span>
        {ket && <span className="mt-1.5 block text-[13px] text-mocha-700">{ket}</span>}
      </span>
    </Link>
  );
}
