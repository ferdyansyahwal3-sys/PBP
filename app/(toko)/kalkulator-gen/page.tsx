import type { Metadata } from "next";
import { Hiasan } from "@/components/Hiasan";
import { KalkulatorGen } from "@/components/gen/KalkulatorGen";
import { genRepo } from "@/lib/repo/gen";

export const metadata: Metadata = {
  title: "Kalkulator gen",
  description: "Hitung perkiraan peluang morph anak ball python dari gen induk jantan dan betina, lengkap dengan penanda risiko letal.",
};

export default async function Page() {
  const data = await genRepo.ambilDataGen();
  return (
    <div className="relative isolate overflow-x-clip">
      {/* hiasan garis tipis di tepi saja; arah cabang sama dengan halaman ular (dari pojok ke tengah), HP dan desktop dibedakan */}
      <Hiasan jenis="daun" className="-right-8 top-6 h-[200px] w-[140px] lg:-scale-x-100 lg:right-4 lg:top-10 lg:h-[300px] lg:w-[208px]" />
      <Hiasan jenis="lepas" className="-left-6 top-[34%] h-[44px] w-[78px] rotate-[24deg] lg:left-3 lg:top-[30%] lg:h-[60px] lg:w-[106px]" />
      <Hiasan jenis="lepas" className="-right-6 top-[60%] h-[40px] w-[70px] rotate-[200deg] lg:hidden" />
      <Hiasan jenis="ular" className="hidden lg:right-0 lg:top-[52%] lg:block lg:h-[94px] lg:w-[200px]" />
      <Hiasan jenis="daun" className="-left-10 bottom-16 h-[170px] w-[118px] -scale-x-100 lg:scale-x-100 lg:bottom-10 lg:left-2 lg:h-[250px] lg:w-[174px]" />
    <section className="relative mx-auto max-w-[1280px] px-5 pb-[132px] pt-12 lg:px-10 lg:pb-24 lg:pt-20">
      <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">Kalkulator gen</p>
      <h1 className="mt-3 font-display text-[44px] font-medium leading-[.95] lg:text-[64px] lg:tracking-[-0.5px]">
        Hitung peluang <em className="text-mocha-500">anak</em> ular
      </h1>
      <p className="mt-4 max-w-[520px] text-base leading-[1.65] text-mocha-700 lg:text-lg lg:leading-[1.7]">
        Pilih gen induk jantan dan betina, lalu lihat kemungkinan morph anaknya. Gen yang datanya belum pasti ditandai, tidak ditebak.
      </p>
      <div className="mt-10 lg:mt-12">
        <KalkulatorGen data={data} />
      </div>
    </section>
    </div>
  );
}
