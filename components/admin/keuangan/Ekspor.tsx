"use client";
import { Download, Printer } from "lucide-react";
import { csv } from "@/lib/hitung/keuangan";

const tombol = "d-tombolSub tombol-tekan flex h-9 items-center gap-1.5 rounded-pil px-3.5 text-[13px] font-medium";

/** Ekspor CSV dari data yang sedang tampil; PDF lewat dialog cetak browser. */
export function Ekspor({ nama, baris, pdf }: { nama: string; baris: (string | number | null)[][]; pdf?: boolean }) {
  function unduh() {
    const url = URL.createObjectURL(new Blob([csv(baris)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${nama}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="k-tanpaCetak flex flex-wrap justify-end gap-2">
      <button type="button" onClick={unduh} className={tombol}><Download size={15} strokeWidth={1.8} aria-hidden /> CSV</button>
      {pdf && <button type="button" onClick={() => window.print()} className={tombol}><Printer size={15} strokeWidth={1.8} aria-hidden /> Cetak / PDF</button>}
    </div>
  );
}
