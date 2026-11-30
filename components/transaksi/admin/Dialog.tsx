"use client";
import { X } from "lucide-react";
import { useEffect } from "react";

/** Dialog konfirmasi/form admin (DESIGN §3.15): radius 28, putih-hangat, maks 440px, latar cokelat transparan. */
export function Dialog({ judul, onTutup, children }: { judul: string; onTutup: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onTutup]);
  return (
    <div className="anim-latar fixed inset-0 z-30 flex items-end justify-center bg-[rgba(85,55,20,.32)] p-4 lg:items-center" onMouseDown={(e) => e.target === e.currentTarget && onTutup()}>
      <div role="dialog" aria-modal="true" aria-label={judul} className="anim-skala w-full max-w-[440px] rounded-[28px] bg-putih-hangat p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold leading-tight">{judul}</h2>
          <button type="button" onClick={onTutup} aria-label="Tutup" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sand"><X size={16} aria-hidden /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const tombolUtama = "tombol-tekan inline-flex items-center justify-center gap-2 rounded-pil px-6 py-3 text-[15px] font-medium text-krem disabled:opacity-60";
export const tombolOutline = "tombol-tekan inline-flex items-center justify-center gap-2 rounded-pil border border-mocha-900 px-6 py-3 text-[15px] font-medium disabled:opacity-60";
export const tombolBahaya = "tombol-tekan inline-flex items-center justify-center gap-2 rounded-pil border border-bata px-6 py-3 text-[15px] font-medium text-bata disabled:opacity-60";
export const inputAdmin = "h-[46px] w-full rounded-pil border border-sand bg-putih-hangat px-4 text-[15px]";
