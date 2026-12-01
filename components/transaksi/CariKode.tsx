"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { normalisasiKode } from "@/lib/hitung/kode";
import { kelasInput } from "./Kolom";

/** Form masukkan kode pesanan (`/pesanan`). */
export function CariKode({ awal = "" }: { awal?: string }) {
  const router = useRouter();
  const [kode, setKode] = useState(awal);
  return (
    <form onSubmit={(e) => { e.preventDefault(); const k = normalisasiKode(kode); if (k) router.push(`/pesanan/${k}`); }} className="flex max-w-[520px] flex-col gap-3 sm:flex-row">
      <label className="flex-1"><span className="sr-only">Kode pesanan</span>
        <input className={`${kelasInput()} tracking-[1px]`} value={kode} onChange={(e) => setKode(e.target.value)} placeholder="PBP-7K3QX9M2" autoCapitalize="characters" autoComplete="off" spellCheck={false} />
      </label>
      <button type="submit" className="tombol-tekan h-11 rounded-pil px-8 text-[15px] lg:h-[50px] lg:text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Cari pesanan</button>
    </form>
  );
}
