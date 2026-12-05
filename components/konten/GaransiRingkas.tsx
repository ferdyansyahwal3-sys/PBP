import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { GARANSI_RINGKAS, GARANSI_SYARAT_RINGKAS, TAUTAN_GARANSI } from "@/lib/repo/konten-garansi";

/** Ringkasan garansi di halaman ular (Revisi 1, L3) + tautan ke Peraturan Garansi lengkap. */
export function GaransiRingkas() {
  return (
    <section className="mt-6 rounded-[18px] border border-sand bg-putih-hangat px-5 py-4" aria-labelledby="garansi">
      <h2 id="garansi" className="flex items-center gap-2 font-display text-2xl font-semibold">
        <ShieldCheck size={20} strokeWidth={1.5} aria-hidden /> Garansi
      </h2>
      <ul className="mt-2 flex flex-col gap-1.5 text-[15px] leading-[1.6]">
        {GARANSI_RINGKAS.map((g) => (
          <li key={g.label}><span className="font-semibold">{g.label}:</span> <span className="text-mocha-700">{g.isi}.</span></li>
        ))}
        <li className="text-mocha-700">{GARANSI_SYARAT_RINGKAS}</li>
      </ul>
      <Link href={TAUTAN_GARANSI} className="tautan mt-2 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium">
        Baca Peraturan Garansi <ArrowRight size={15} strokeWidth={1.8} aria-hidden />
      </Link>
    </section>
  );
}
