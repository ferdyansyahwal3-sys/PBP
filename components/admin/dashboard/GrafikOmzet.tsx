"use client";
import { useState } from "react";
import { formatRupiah } from "@/lib/format";

type Titik = { label: string; kotor: number; bersih: number };

function skala(maks: number) {
  if (maks <= 0) return 1_000_000;
  const p = 10 ** Math.floor(Math.log10(maks * 1.1));
  return ([1, 2, 2.5, 4, 5, 10].map((k) => k * p).find((v) => v >= maks * 1.1)) ?? p * 10;
}
const singkat = (n: number) => (n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)} jt` : n >= 1_000 ? `${Math.round(n / 1_000)} rb` : String(n));

/** Batang omzet bersih per bulan: batang bulat, bulan aktif berisi gradasi jingga karamel dan label nominal (gaya referensi dashboard gelap). */
export function GrafikOmzet({ data }: { data: Titik[] }) {
  const [aktif, setAktif] = useState(data.length - 1);
  const [tip, setTip] = useState<number | null>(null);
  const atas = skala(Math.max(...data.map((d) => d.bersih), 0));
  const kosong = data.every((d) => d.bersih === 0);
  return (
    <div>
      <div className="flex gap-3">
        <div className="flex h-[210px] flex-col justify-between pb-6 text-right text-[11.5px]" style={{ color: "var(--d-redup)" }} aria-hidden>
          {[atas, atas * 0.75, atas * 0.5, atas * 0.25, 0].map((v) => <span key={v}>{singkat(v)}</span>)}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100%-24px)]" aria-hidden>
            {[0, 25, 50, 75, 100].map((f) => <i key={f} className="absolute inset-x-0 border-t border-dashed" style={{ top: `${f}%`, borderColor: "var(--d-trek)" }} />)}
          </div>
          <ul className="relative flex h-[210px] items-stretch justify-between gap-1.5" role="list" aria-label="Omzet bersih per bulan" onPointerLeave={() => { setTip(null); setAktif(data.length - 1); }}>
            {data.map((d, i) => {
              const tinggi = Math.max((d.bersih / atas) * 100, d.bersih > 0 ? 4 : 0), on = i === aktif;
              return (
                <li key={d.label + i} className="flex flex-1 flex-col items-center" onPointerEnter={() => { setAktif(i); setTip(i); }} onClick={() => { setAktif(i); setTip(i); }}>
                  <div className="relative flex w-full flex-1 items-end justify-center">
                    {tip === i && (
                      <span className="d-tip absolute z-10 w-max rounded-[10px] px-2.5 py-1.5 text-[11.5px] leading-snug" style={{ bottom: `calc(${tinggi}% + 10px)`, ...(i === 0 ? { left: 0 } : i === data.length - 1 ? { right: 0 } : {}) }} role="status">
                        <b className="block">{d.label}</b>
                        <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: "#E08A40" }} aria-hidden />Bersih {formatRupiah(d.bersih)}</span>
                        <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: "var(--d-batang)", outline: "1px solid currentColor" }} aria-hidden />Kotor {formatRupiah(d.kotor)}</span>
                      </span>
                    )}
                    <span className="block w-[min(34px,70%)] rounded-full transition-[background] duration-200" style={{ height: `${tinggi || 2}%`, minHeight: 6, background: on ? "linear-gradient(180deg,#F8C690 0%,#E08A40 100%)" : "var(--d-batang)", boxShadow: on ? "0 0 18px rgba(240,154,77,.55)" : undefined }} />
                  </div>
                  <span className={`mt-2 h-[22px] px-2 text-[12px] leading-[22px] ${on ? "d-tip rounded-full font-semibold" : ""}`} style={on ? undefined : { color: "var(--d-redup)" }}>{d.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      {kosong ? <p className="mt-4 text-[13px]" style={{ color: "var(--d-redup)" }}>Belum ada penjualan lunas dalam 6 bulan terakhir.</p> : <p className="mt-4 text-[12.5px]" style={{ color: "var(--d-redup)" }}>Arahkan kursor ke batang untuk melihat nominal bersih dan kotor.</p>}
    </div>
  );
}
