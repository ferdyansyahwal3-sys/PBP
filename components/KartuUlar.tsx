import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { formatRupiah } from "@/lib/format";
import type { UlarPublik } from "@/lib/types";
import { FotoKosong } from "./FotoKosong";
import { BukaUlar } from "./PopupUlar";
import { PilStatus } from "./PilStatus";

/** Kartu ular 4:5. Tanpa border, tanpa bayangan (DESIGN §3.7). Sold: pudar + grayscale. */
export function KartuUlar({ ular, prioritas = false, sizes }: { ular: UlarPublik; prioritas?: boolean; sizes?: string }) {
  const cover = ular.media.find((m) => m.tipe === "foto") ?? ular.media[0];
  const sold = ular.status.kode === "sold";
  const gambar = cover?.tipe === "video" ? cover.poster_url : cover?.url;
  return (
    <BukaUlar ular={ular} className={`kartu-ular flex flex-col gap-2.5 lg:gap-3.5 ${sold ? "opacity-55" : ""}`}>
      <div className="kartu-foto relative aspect-[4/5] overflow-hidden rounded-kartu-hp lg:rounded-kartu">
        {gambar ? (
          <Image
            src={gambar}
            alt={`${ular.nama}, ${ular.jenis_kelamin.toLowerCase()}, ${ular.berat_gram} gram`}
            fill
            sizes={sizes ?? "(min-width:1024px) 280px, 50vw"}
            className={`object-cover ${sold ? "grayscale" : ""}`}
            priority={prioritas}
          />
        ) : (
          <FotoKosong />
        )}
        <div className="absolute left-2 top-2 lg:left-3 lg:top-3">
          <PilStatus status={ular.status} />
        </div>
      </div>
      <div className="px-0.5">
        <h3 className="truncate font-display text-xl font-semibold leading-[1.1] lg:text-[26px] lg:leading-[1.05]">{ular.nama}</h3>
        <p className="mt-1 text-xs text-mocha-700 lg:mt-1.5 lg:text-sm">
          {ular.jenis_kelamin} · {ular.berat_gram} g
          {ular.het_info && <span className="hidden lg:inline"> · {ular.het_info}</span>}
        </p>
        <div className="mt-1 flex items-center justify-between lg:mt-2">
          <span className="text-sm font-semibold tracking-[.2px] lg:text-[17px]">{formatRupiah(ular.harga)}</span>
          <span className="hidden items-center gap-1 text-sm text-mocha-700 lg:flex">
            Detail <ArrowRight size={16} strokeWidth={1.8} aria-hidden />
          </span>
        </div>
      </div>
    </BukaUlar>
  );
}
