"use client";
import { useRef, useState } from "react";
import { formatRupiah } from "@/lib/format";
import { s } from "./estetika";

type Titik = { label: string; kotor: number; bersih: number };

function skala(maks: number) {
  if (maks <= 0) return 1_000_000;
  const p = 10 ** Math.floor(Math.log10(maks * 1.1));
  return ([1, 2, 2.5, 4, 5, 10].map((k) => k * p).find((v) => v >= maks * 1.1)) ?? p * 10;
}
const singkat = (n: number) => (n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)} jt` : n >= 1_000 ? `${Math.round(n / 1_000)} rb` : String(n));

/** Grafik area omzet bersih per bulan, dengan penunjuk (tooltip) yang mengikuti pointer. Bentuk di SVG, teks di HTML supaya tetap terbaca di HP. */
export function GrafikOmzet({ data }: { data: Titik[] }) {
  const [aktif, setAktif] = useState(data.length - 1);
  const kotak = useRef<HTMLDivElement>(null);
  const atas = skala(Math.max(...data.map((d) => d.bersih), 0));
  const W = 600, H = 200;
  const x = (i: number) => (data.length === 1 ? W / 2 : (i / (data.length - 1)) * W);
  const y = (v: number) => H - (Math.max(v, 0) / atas) * (H - 16) - 4;
  const pts = data.map((d, i) => [x(i), y(d.bersih)] as const);
  let garis = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2;
    garis += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  const area = `${garis} L${W},${H} L0,${H} Z`;
  const gerak = (e: React.PointerEvent) => {
    const r = kotak.current!.getBoundingClientRect();
    setAktif(Math.min(data.length - 1, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * (data.length - 1)))));
  };
  const a = data[aktif], pa = (aktif / (data.length - 1)) * 100;
  const kosong = data.every((d) => d.bersih === 0);

  return (
    <div>
      <div className="flex gap-3">
        <div className="flex h-[200px] flex-col justify-between pb-1 text-right text-[11.5px]" style={{ color: "var(--d-redup)" }} aria-hidden>
          {[atas, atas * 0.75, atas * 0.5, atas * 0.25, 0].map((v) => <span key={v}>{singkat(v)}</span>)}
        </div>
        <div className="min-w-0 flex-1">
          <div ref={kotak} onPointerMove={gerak} onPointerLeave={() => setAktif(data.length - 1)} className="relative h-[200px] touch-pan-y" role="img" aria-label={`Omzet bersih ${data[0].label} sampai ${data[data.length - 1].label}`}>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              <defs>
                <linearGradient id="g-omzet" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#F2CF98" stopOpacity=".5" /><stop offset="1" stopColor="#F2CF98" stopOpacity="0" /></linearGradient>
              </defs>
              {[0, .25, .5, .75, 1].map((f) => <line key={f} x1="0" x2={W} y1={4 + f * (H - 8)} y2={4 + f * (H - 8)} stroke="rgba(251,243,228,.1)" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />)}
              <path d={area} fill="url(#g-omzet)" />
              <path d={garis} fill="none" stroke="#F2CF98" strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <line x1={x(aktif)} x2={x(aktif)} y1="0" y2={H} stroke="rgba(251,243,228,.45)" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#4F3318] bg-[#FBF3E4]" style={{ left: `${pa}%`, top: `${(pts[aktif][1] / H) * 100}%` }} />
            <div className="pointer-events-none absolute z-10 min-w-[132px] rounded-[14px] border px-3 py-2 text-[12.5px] shadow-lg" style={{ left: `${pa}%`, top: `${(pts[aktif][1] / H) * 100}%`, transform: pa > 55 ? "translate(calc(-100% - 14px), -50%)" : "translate(-50%, calc(-100% - 12px))", background: "rgba(40,22,6,.92)", borderColor: "var(--d-garis)" }}>
              <span className="block" style={{ color: "var(--d-redup)" }}>{a.label}</span>
              <span className="block text-[15px] font-semibold">{formatRupiah(a.bersih)}</span>
              <span className="block" style={{ color: "var(--d-redup)" }}>kotor {formatRupiah(a.kotor)}</span>
            </div>
          </div>
          <div className="mt-2 flex justify-between text-[12px]" style={{ color: "var(--d-redup)" }}>
            {data.map((d, i) => <span key={d.label + i} className={i === aktif ? `${s.tombolEmas} rounded-full px-2.5 py-0.5 font-semibold` : "px-2.5 py-0.5"}>{d.label}</span>)}
          </div>
        </div>
      </div>
      {kosong && <p className="mt-3 text-[13px]" style={{ color: "var(--d-redup)" }}>Belum ada penjualan lunas dalam 6 bulan terakhir.</p>}
    </div>
  );
}
