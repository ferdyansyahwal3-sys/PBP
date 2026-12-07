"use client";
import { X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

/** Screenshot chat WA dari pembeli (PRD hal. 18): kartu geser, ketuk untuk layar penuh. [turunan] */
export function TestimoniScreenshot({ items }: { items: { id: string; nama: string; url: string }[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [aktif, setAktif] = useState<{ nama: string; url: string } | null>(null);
  return (
    <>
      <ul aria-label="Screenshot chat pembeli" className="noscroll -mx-5 mt-4 flex snap-x gap-3.5 overflow-x-auto px-5 pb-1 lg:mx-0 lg:gap-5 lg:px-0">
        {items.map((x) => (
          <li key={x.id} className="w-[46%] shrink-0 snap-start sm:w-[220px]">
            <button type="button" onClick={() => { setAktif(x); dialog.current?.showModal(); }} className="tombol-tekan relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-kartu-hp border border-sand bg-linen" aria-label={`Perbesar chat dari ${x.nama}`}>
              <Image src={x.url} alt={`Chat dari ${x.nama}`} fill sizes="220px" className="object-cover object-top" />
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} onClose={() => setAktif(null)} onClick={() => dialog.current?.close()} className="m-auto h-[92dvh] w-[min(94vw,520px)] bg-transparent p-0 backdrop:bg-[rgba(30,20,10,.85)]">
        {aktif && (
          <span className="relative block h-full w-full">
            <Image src={aktif.url} alt={`Chat dari ${aktif.nama}`} fill sizes="520px" className="object-contain" />
            <button type="button" aria-label="Tutup" className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full bg-krem text-mocha-900"><X size={18} aria-hidden /></button>
          </span>
        )}
      </dialog>
    </>
  );
}
