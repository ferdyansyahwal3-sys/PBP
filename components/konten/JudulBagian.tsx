import type { ReactNode } from "react";

/** Eyebrow + H2 bagian Beranda (DESIGN §2: judul bagian 64/44px, satu kata miring). */
export function JudulBagian({ eyebrow, children, aksi }: { eyebrow: string; children: ReactNode; aksi?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 lg:mb-10">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">{eyebrow}</p>
        <h2 className="mt-3 font-display text-[44px] font-medium leading-[.95] lg:text-[64px] lg:tracking-[-.5px]">{children}</h2>
      </div>
      {aksi}
    </div>
  );
}
