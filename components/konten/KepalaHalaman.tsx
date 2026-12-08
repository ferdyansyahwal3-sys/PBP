import type { ReactNode } from "react";

/** Eyebrow + H1 gaya hero K3 mini (satu kata miring per judul, DESIGN §3.17 / §7.3). HP rata tengah (pilihan Ferdy 2026-12-08). */
export function KepalaHalaman({ eyebrow, children, deskripsi }: { eyebrow: string; children: ReactNode; deskripsi?: string }) {
  return (
    <header className="max-lg:text-center">
      <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">{eyebrow}</p>
      <h1 className="mt-3 font-display text-[44px] font-semibold leading-[.95] lg:text-[64px]">{children}</h1>
      {deskripsi && <p className="mt-4 max-w-[520px] max-lg:mx-auto text-base leading-[1.65] text-mocha-700 lg:text-lg lg:leading-[1.7]">{deskripsi}</p>}
    </header>
  );
}
