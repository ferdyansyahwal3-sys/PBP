"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Hitung mundur (tidak dianimasikan, DESIGN §3.13). Habis → muat ulang halaman supaya status ikut berubah. */
export function Hitung({ sampai, judul }: { sampai: string; judul: string }) {
  const router = useRouter();
  const [sisa, setSisa] = useState<number | null>(null);
  useEffect(() => {
    const t = new Date(sampai).getTime();
    const f = () => setSisa(Math.max(0, t - Date.now()));
    f();
    const id = setInterval(f, 1000);
    return () => clearInterval(id);
  }, [sampai]);
  useEffect(() => { if (sisa === 0) router.refresh(); }, [sisa, router]);
  const d = sisa === null ? null : Math.floor(sisa / 86_400_000);
  const j = sisa === null ? 0 : Math.floor((sisa % 86_400_000) / 3_600_000);
  const m = sisa === null ? 0 : Math.floor((sisa % 3_600_000) / 60_000);
  const s = sisa === null ? 0 : Math.floor((sisa % 60_000) / 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="rounded-[22px] bg-linen px-5 py-4">
      <p className="text-[13px] text-mocha-700">{judul}</p>
      <p className="tabular mt-1 text-[28px] font-semibold leading-none" aria-live="off">
        {sisa === null ? "--:--:--" : `${d ? `${d} hari ` : ""}${p(j)}:${p(m)}:${p(s)}`}
      </p>
    </div>
  );
}
