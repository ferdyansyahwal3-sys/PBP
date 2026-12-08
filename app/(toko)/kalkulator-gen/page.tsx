import type { Metadata } from "next";
import type { PropsHiasan } from "@/components/Hiasan";
import { KalkulatorGen } from "@/components/gen/KalkulatorGen";
import { LatarHalaman } from "@/components/LatarHalaman";
import { genRepo } from "@/lib/repo/gen";

export const metadata: Metadata = {
  title: "Kalkulator gen",
  description: "Hitung perkiraan peluang morph anak ball python dari gen induk jantan dan betina, lengkap dengan penanda risiko letal.",
};

// latar Kalkulator gen: daun di tepi, satu ular di HP (dekat judul) dan desktop (samping hasil)
const LATAR: PropsHiasan[] = [
  { jenis: "daun", sisi: "kanan", className: "-right-8 top-6 h-[200px] w-[140px] lg:right-4 lg:top-10 lg:h-[300px] lg:w-[208px]" },
  { jenis: "lepas", className: "-left-6 top-[34%] h-[44px] w-[78px] rotate-[24deg] lg:left-3 lg:top-[30%] lg:h-[60px] lg:w-[106px]" },
  { jenis: "lepas", className: "-right-6 top-[60%] h-[40px] w-[70px] rotate-[200deg] lg:hidden" },
  { jenis: "ular", className: "right-1 bottom-14 h-[66px] w-[140px] lg:right-0 lg:bottom-auto lg:top-[52%] lg:h-[108px] lg:w-[230px]" },
  { jenis: "daun", sisi: "kiri", className: "-left-10 bottom-24 h-[170px] w-[118px] lg:bottom-10 lg:left-2 lg:h-[250px] lg:w-[174px]" },
];

export default async function Page({ searchParams }: { searchParams: Promise<{ gen?: string | string[] }> }) {
  const { gen } = await searchParams;
  const data = await genRepo.ambilDataGen();
  return (
    <LatarHalaman susunan={LATAR}>
    <section className="relative mx-auto max-w-[1280px] px-5 pb-[132px] pt-12 lg:px-10 lg:pb-24 lg:pt-20">
      <p className="max-lg:text-center text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">Kalkulator gen</p>
      <h1 className="mt-3 font-display text-[44px] font-semibold max-lg:text-center leading-[.95] lg:text-[64px] lg:tracking-[-0.5px]">
        Hitung peluang <em className="text-mocha-500">anak</em> ular
      </h1>
      <p className="mt-4 max-w-[520px] max-lg:mx-auto max-lg:text-center text-base leading-[1.65] text-mocha-700 lg:text-lg lg:leading-[1.7]">
        Pilih gen induk jantan dan betina, lalu lihat kemungkinan morph anaknya. Gen yang datanya belum pasti ditandai, tidak ditebak.
      </p>
      <div className="mt-10 lg:mt-12">
        <KalkulatorGen data={data} genAwal={typeof gen === "string" ? gen : undefined} />
      </div>
    </section>
    </LatarHalaman>
  );
}
