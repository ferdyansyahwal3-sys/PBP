import type { ReactNode } from "react";

/** Eyebrow + H1 gaya hero K3 mini (satu kata miring per judul, DESIGN §3.17 / §7.3). */
export function KepalaHalaman({ eyebrow, children, deskripsi }: { eyebrow: string; children: ReactNode; deskripsi?: string }) {
  return (
    <header>
      <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">{eyebrow}</p>
      <h1 className="mt-3 font-display text-[44px] font-medium leading-[.95] lg:text-[64px]">{children}</h1>
      {deskripsi && <p className="mt-4 max-w-[520px] text-base leading-[1.65] text-mocha-700 lg:text-lg lg:leading-[1.7]">{deskripsi}</p>}
    </header>
  );
}
