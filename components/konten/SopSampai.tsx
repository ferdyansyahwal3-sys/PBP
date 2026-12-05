import { SOP_JUDUL, SOP_LANGKAH, SOP_PENUTUP } from "@/lib/repo/konten-garansi";

/** SOP "Setelah ball python sampai" (isi: lib/repo/konten-garansi). Dipakai FAQ, Cara merawat, dan Lacak. */
export function SopSampai({ id = "sop-sampai", className = "" }: { id?: string; className?: string }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className={`scroll-mt-6 rounded-kartu-hp border border-sand bg-putih-hangat px-5 py-6 lg:rounded-kartu lg:px-8 lg:py-8 ${className}`}>
      <h2 id={`h-${id}`} className="font-display text-[32px] font-semibold leading-tight lg:text-[40px]">{SOP_JUDUL}</h2>
      <ol className="mt-4 flex flex-col">
        {SOP_LANGKAH.map((l, i) => (
          <li key={l} className="flex gap-4 border-t border-sand py-3.5 first:border-t-0">
            <span aria-hidden className="w-5 shrink-0 font-display text-[22px] font-medium italic leading-[1.2] text-mocha-500">{i + 1}</span>
            <span className="text-base leading-[1.65]">{l}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[15px] leading-[1.65] text-mocha-700">{SOP_PENUTUP}</p>
    </section>
  );
}
