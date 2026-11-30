"use client";
import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

export type ItemFaq = { id: string; pertanyaan: string; jawaban: string };

/** Accordion FAQ (DESIGN §5 #4): tinggi lewat grid-template-rows 0fr→1fr + opacity, 200ms ease-out. Satu terbuka sekali waktu. */
export function AkordeonFaq({ items }: { items: ItemFaq[] }) {
  const [buka, setBuka] = useState<string | null>(null);
  const dasar = useId();
  return (
    <ul className="border-t border-sand">
      {items.map((f) => {
        const terbuka = buka === f.id;
        const idPanel = `${dasar}-${f.id}`;
        return (
          <li key={f.id} className="border-b border-sand">
            <h3>
              <button
                type="button"
                aria-expanded={terbuka}
                aria-controls={idPanel}
                onClick={() => setBuka(terbuka ? null : f.id)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left text-[17px] font-medium leading-snug lg:py-6 lg:text-xl"
              >
                {f.pertanyaan}
                <ChevronDown size={20} strokeWidth={1.6} aria-hidden className={`shrink-0 text-mocha-700 transition-transform duration-200 ease-[var(--ease-out)] ${terbuka ? "rotate-180" : ""}`} />
              </button>
            </h3>
            <div
              id={idPanel}
              inert={!terbuka}
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[var(--ease-out)] ${terbuka ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
              <div className="overflow-hidden">
                <p className="max-w-[720px] pb-6 text-base leading-[1.75] text-mocha-700 lg:text-[17px]">{f.jawaban}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
