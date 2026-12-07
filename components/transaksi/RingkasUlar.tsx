import { Camera } from "lucide-react";
import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import type { RingkasUlar as T } from "@/lib/repo/transaksi-types";

/** Kartu ringkas ular (DESIGN §3.13): foto 72×90, nama, morph, harga. */
export function RingkasUlar({ ular, tautan = true, bingkai = "rounded-[22px] border border-sand bg-putih-hangat" }: { ular: T | null; tautan?: boolean; bingkai?: string }) {
  if (!ular) return null;
  const isi = (
    <>
      <div className="relative h-[90px] w-[72px] shrink-0 overflow-hidden rounded-[14px]" style={{ background: "var(--g-foto-kosong)" }}>
        {ular.foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ular.foto} alt="" className="h-full w-full object-cover" />
        ) : (
          <Camera size={22} strokeWidth={1.2} className="absolute inset-0 m-auto text-[rgba(85,55,20,.38)]" aria-hidden />
        )}
      </div>
      <div className="min-w-0">
        <p className="truncate font-display text-[22px] font-semibold leading-tight">{ular.nama}</p>
        <p className="truncate text-sm text-mocha-700">{ular.morph}</p>
        <p className="mt-1 text-[15px] font-semibold">{formatRupiah(ular.harga)}</p>
      </div>
    </>
  );
  const kelas = `flex items-center gap-4 p-3 ${bingkai}`;
  return tautan ? <Link href={`/ular/${ular.slug}`} className={kelas}>{isi}</Link> : <div className={kelas}>{isi}</div>;
}
