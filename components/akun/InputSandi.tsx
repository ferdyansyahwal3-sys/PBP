"use client";
import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { kelasInput } from "@/components/transaksi/Kolom";

export function InputSandi({ autoComplete, hint, minLength }: { autoComplete: string; hint?: string; minLength?: number }) {
  const [lihat, setLihat] = useState(false);
  const id = useId();
  return (
    <div className="flex flex-col gap-2 text-sm font-medium">
      <label htmlFor={id}>Password</label>
      <div className="relative">
        <input id={id} name="password" type={lihat ? "text" : "password"} className={`${kelasInput()} pr-14`} autoComplete={autoComplete} minLength={minLength} required />
        <button type="button" onClick={() => setLihat((v) => !v)} aria-label={lihat ? "Sembunyikan password" : "Tampilkan password"} className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-mocha-700">
          {lihat ? <EyeOff size={18} strokeWidth={1.6} aria-hidden /> : <Eye size={18} strokeWidth={1.6} aria-hidden />}
        </button>
      </div>
      {hint && <span className="text-[13px] font-normal text-mocha-700">{hint}</span>}
    </div>
  );
}
