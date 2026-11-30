import { ArrowRight } from "lucide-react";
import { linkWA } from "@/lib/format";

/** Penutup halaman konten: "Masih bingung? Tanya via WA" (PRD §4.5–4.6). */
export function AjakanWA({ judul, wa, pesan }: { judul: string; wa: string; pesan: string }) {
  return (
    <div className="mt-12 flex flex-col items-start gap-4 border-t border-sand pt-8 lg:mt-16 lg:flex-row lg:items-center lg:justify-between lg:pt-10">
      <p className="font-display text-[28px] font-medium leading-[1.05] lg:text-[34px]">{judul}</p>
      <a href={linkWA(wa, pesan)} className="tombol-tekan flex items-center gap-2 rounded-pil px-8 py-[17px] text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}>
        Tanya via WA <ArrowRight size={16} strokeWidth={1.8} aria-hidden />
      </a>
    </div>
  );
}
