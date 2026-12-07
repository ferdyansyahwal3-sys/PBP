"use client";
import { useState } from "react";

/** Donat (SVG): arahkan kursor ke irisan atau legenda untuk menyorot dan melihat jumlah serta persentasenya di tengah. */
export function Donat({ bagian, total, labelTotal }: { bagian: { label: string; nilai: number; warna: string }[]; total: number; labelTotal: string }) {
  const [aktif, setAktif] = useState<string | null>(null);
  const R = 42, K = 2 * Math.PI * R;
  let mulai = 0;
  const sorot = bagian.find((b) => b.label === aktif);
  return (
    <div className="flex flex-nowrap items-center gap-4 lg:gap-5" onPointerLeave={() => setAktif(null)}>
      <div className="relative h-[112px] w-[112px] shrink-0 lg:h-[124px] lg:w-[124px]">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={bagian.map((b) => `${b.label} ${b.nilai}`).join(", ")}>
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--d-trek)" strokeWidth="12" />
          {total > 0 && bagian.filter((b) => b.nilai > 0).map((b) => {
            const pj = (b.nilai / total) * K, on = aktif === b.label;
            const el = <circle key={b.label} cx="60" cy="60" r={R} fill="none" stroke={b.warna} strokeWidth={on ? 16 : 12} strokeLinecap="butt" strokeDasharray={`${Math.max(pj - 3, 0.1)} ${K}`} strokeDashoffset={-mulai} opacity={aktif && !on ? 0.45 : 1} style={{ transition: "stroke-width .15s, opacity .15s" }} onPointerEnter={() => setAktif(b.label)} />;
            mulai += pj;
            return el;
          })}
        </svg>
        <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[26px] font-semibold leading-none">{sorot ? sorot.nilai : total}</span>
          <span className="mt-1 max-w-[80px] text-[11.5px] leading-tight" style={{ color: "var(--d-redup)" }}>{sorot ? `${sorot.label} · ${total ? Math.round((sorot.nilai / total) * 100) : 0}%` : labelTotal}</span>
        </span>
      </div>
      <ul className="flex min-w-0 flex-1 flex-col gap-1 text-[14px]">
        {bagian.map((b) => (
          <li key={b.label} onPointerEnter={() => setAktif(b.label)} onClick={() => setAktif(b.label)} className="d-baris flex cursor-default items-center justify-between gap-3 rounded-[10px] px-2 py-1">
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: b.warna }} aria-hidden />{b.label}</span>
            <span className="font-semibold">{b.nilai}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
