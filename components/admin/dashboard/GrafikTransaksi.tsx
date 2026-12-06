"use client";
import { useState } from "react";

type Bulan = { label: string; order: number; booking: number; po: number };
const JALUR = [["order", "Order langsung", "var(--d-g1)"], ["booking", "Booking", "var(--d-g2)"], ["po", "PO", "var(--d-g3)"]] as const;

/** Batang bertumpuk: transaksi masuk per bulan menurut jalur. Arahkan kursor ke batang untuk melihat rincian warna dan jumlahnya. */
export function GrafikTransaksi({ data }: { data: Bulan[] }) {
  const [aktif, setAktif] = useState<number | null>(null);
  const maks = Math.max(...data.map((d) => d.order + d.booking + d.po), 1);
  const jumlah = data.reduce((a, d) => a + d.order + d.booking + d.po, 0);
  return (
    <div className="flex min-h-[210px] flex-1 flex-col">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px]" style={{ color: "var(--d-redup)" }}>
        {JALUR.map(([k, l, w]) => <li key={k} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: w }} aria-hidden />{l}</li>)}
      </ul>
      <ul className="mt-5 flex flex-1 items-stretch justify-between gap-2" role="list" aria-label="Transaksi masuk per bulan" onPointerLeave={() => setAktif(null)}>
        {data.map((d, i) => {
          const total = d.order + d.booking + d.po, on = aktif === i;
          const rata = i === 0 ? "left-0" : i === data.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2";
          return (
            <li key={d.label} className="relative flex flex-1 flex-col items-center" onPointerEnter={() => setAktif(i)} onClick={() => setAktif(i)}>
              {on && (
                <div className={`d-tip pointer-events-none absolute -top-1 z-20 w-max min-w-[132px] -translate-y-full rounded-[12px] px-3 py-2 text-[12px] ${rata}`} role="status">
                  <p className="mb-1 font-semibold">{d.label} · {total} transaksi</p>
                  {JALUR.map(([k, l, w]) => <p key={k} className="flex items-center justify-between gap-3"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: w }} aria-hidden />{l}</span><b>{d[k]}</b></p>)}
                </div>
              )}
              <div className="flex w-full flex-1 flex-col items-center justify-end gap-1">
                {total > 0 && <span className="text-[12px] font-semibold">{total}</span>}
                <div className="flex w-[min(44px,70%)] flex-col-reverse overflow-hidden rounded-[14px] transition-[filter,transform] duration-200" style={{ height: `${Math.max((total / maks) * 78, total > 0 ? 8 : 2)}%`, minHeight: total > 0 ? 14 : 3, background: total ? undefined : "var(--d-trek)", filter: on ? "brightness(1.12)" : undefined, transform: on ? "scaleX(1.06)" : undefined }}>
                  {JALUR.map(([k, , w]) => d[k] > 0 && <span key={k} style={{ flex: d[k], background: w }} />)}
                </div>
              </div>
              <span className="mt-2 text-[12px]" style={{ color: on ? "var(--d-teks)" : "var(--d-redup)", fontWeight: on ? 600 : 400 }}>{d.label}</span>
            </li>
          );
        })}
      </ul>
      {jumlah === 0 && <p className="mt-2 text-[13px]" style={{ color: "var(--d-redup)" }}>Belum ada transaksi.</p>}
    </div>
  );
}
