import { AlertCircle } from "lucide-react";
import type { ReactNode } from "react";

/** Gaya kolom form transaksi (DESIGN §3.13): pil, border sand, error = ikon + kalimat. */
export const kelasInput = (error?: string) =>
  `h-[50px] w-full rounded-pil border bg-putih-hangat px-5 text-[15px] text-mocha-900 ${error ? "border-bata" : "border-sand"}`;
export const kelasTeks = (error?: string) =>
  `w-full rounded-[22px] border bg-putih-hangat px-5 py-3.5 text-[15px] text-mocha-900 ${error ? "border-bata" : "border-sand"}`;

export function Kolom({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2 text-sm font-medium">
      {label}
      {children}
      {hint && !error && <span className="text-[13px] font-normal text-mocha-700">{hint}</span>}
      {error && <span role="alert" className="flex items-center gap-1.5 text-[13px] font-normal text-bata"><AlertCircle size={14} aria-hidden /> {error}</span>}
    </label>
  );
}

export function Baris({ label, nilai, tebal = false, kecil }: { label: string; nilai: ReactNode; tebal?: boolean; kecil?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-[15px]">
      <span className="text-mocha-700">{label}{kecil && <span className="block text-[13px]">{kecil}</span>}</span>
      <span className={`tabular text-right ${tebal ? "font-semibold" : ""}`}>{nilai}</span>
    </div>
  );
}
