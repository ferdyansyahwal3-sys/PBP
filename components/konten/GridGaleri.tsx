"use client";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type FotoTerkirim = { id: string; url: string; keterangan: string };

/** Grid foto "sudah terkirim"; ketuk → layar penuh (DESIGN §5 #2: scale .95 + opacity, 200ms). */
export function GridGaleri({ foto }: { foto: FotoTerkirim[] }) {
  const [buka, setBuka] = useState<number | null>(null);
  const tutup = useRef<HTMLButtonElement>(null);
  const jumlah = foto.length;

  useEffect(() => {
    if (buka === null) return;
    tutup.current?.focus();
    document.body.style.overflow = "hidden";
    const kb = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(null);
      if (e.key === "ArrowRight") setBuka((x) => (x === null ? x : Math.min(x + 1, jumlah - 1)));
      if (e.key === "ArrowLeft") setBuka((x) => (x === null ? x : Math.max(x - 1, 0)));
    };
    document.addEventListener("keydown", kb);
    return () => { document.removeEventListener("keydown", kb); document.body.style.overflow = ""; };
  }, [buka, jumlah]);

  const f = buka === null ? null : foto[buka];
  const panah = "tombol-tekan absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(251,243,228,.16)] text-krem disabled:opacity-30";
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-5">
        {foto.map((x, i) => (
          <li key={x.id}>
            <button type="button" onClick={() => setBuka(i)} aria-label={`Perbesar foto: ${x.keterangan}`} className="kartu-ular kartu-foto relative block aspect-square w-full overflow-hidden rounded-kartu-hp bg-linen lg:rounded-kartu">
              <Image src={x.url} alt={x.keterangan} fill sizes="(min-width:1024px) 300px, 50vw" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
      {f && (
        <div role="dialog" aria-modal="true" aria-label={f.keterangan} className="anim-latar fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(40,24,8,.92)" }} onClick={() => setBuka(null)}>
          <div className="anim-skala relative h-[78vh] w-[92vw] max-w-[960px]" onClick={(e) => e.stopPropagation()}>
            <Image src={f.url} alt={f.keterangan} fill sizes="92vw" className="object-contain" />
          </div>
          <p className="absolute bottom-6 left-0 right-0 px-6 text-center text-sm text-linen">{f.keterangan} · {buka! + 1}/{jumlah}</p>
          <button ref={tutup} type="button" aria-label="Tutup" onClick={() => setBuka(null)} className="tombol-tekan absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-[rgba(251,243,228,.16)] text-krem"><X size={22} aria-hidden /></button>
          <button type="button" aria-label="Foto sebelumnya" disabled={buka === 0} onClick={(e) => { e.stopPropagation(); setBuka(buka! - 1); }} className={`${panah} left-3`}><ChevronLeft size={22} aria-hidden /></button>
          <button type="button" aria-label="Foto berikutnya" disabled={buka === jumlah - 1} onClick={(e) => { e.stopPropagation(); setBuka(buka! + 1); }} className={`${panah} right-3`}><ChevronRight size={22} aria-hidden /></button>
        </div>
      )}
    </>
  );
}
