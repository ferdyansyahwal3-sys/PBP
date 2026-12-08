"use client";
import { Download, Printer } from "lucide-react";
import { useState } from "react";
import { csv } from "@/lib/hitung/keuangan";

const tombol = "d-tombolSub tombol-tekan flex h-8 items-center gap-1.5 rounded-pil px-3 text-[13px]";

/** Ekspor CSV dari data yang sedang tampil; PDF lewat dialog cetak browser. */
export function Ekspor({ nama, baris, pdf }: { nama: string; baris: (string | number | null)[][]; pdf?: boolean }) {
  const [buka, setBuka] = useState(false);
  const cetak = () => window.print();
  function unduh() {
    const url = URL.createObjectURL(new Blob([csv(baris)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${nama}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="k-tanpaCetak contents">
      <button type="button" onClick={unduh} className={`${tombol} ${pdf ? "max-lg:hidden" : ""}`}><Download size={15} strokeWidth={1.8} aria-hidden /> CSV</button>
      {pdf && <button type="button" onClick={cetak} className={`${tombol} max-lg:hidden`}><Printer size={15} strokeWidth={1.8} aria-hidden /> Cetak / PDF</button>}
      {pdf && (
        // HP: satu tombol Unduh, pilihan CSV atau PDF muncul saat diketuk.
        <div className="relative lg:hidden" onBlur={(ev) => { if (!ev.currentTarget.contains(ev.relatedTarget)) setBuka(false); }}>
          <button type="button" aria-expanded={buka} onClick={(ev) => { ev.currentTarget.focus(); setBuka(!buka); }} className={tombol}><Download size={15} strokeWidth={1.8} aria-hidden /> Unduh</button>
          {buka && (
            <div className="absolute right-0 top-10 z-30 flex w-36 flex-col rounded-[14px] p-1 text-[13px]" style={{ background: "var(--k-solid)", border: "1px solid var(--d-garis)", boxShadow: "0 12px 30px rgba(0,0,0,.25)" }}>
              <button type="button" onClick={() => { setBuka(false); unduh(); }} className="flex h-10 items-center gap-2 rounded-[10px] px-3"><Download size={15} strokeWidth={1.8} aria-hidden /> File CSV</button>
              <button type="button" onClick={() => { setBuka(false); cetak(); }} className="flex h-10 items-center gap-2 rounded-[10px] px-3"><Printer size={15} strokeWidth={1.8} aria-hidden /> Cetak / PDF</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
