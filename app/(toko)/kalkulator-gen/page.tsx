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
      {/* hiasan garis tipis di tepi saja, sama seperti katalog dan halaman ular (permintaan Ferdy) */}
      <Hiasan jenis="daun" className="-right-8 top-4 h-[180px] w-[126px] lg:right-4 lg:top-10 lg:h-[300px] lg:w-[208px]" />
      <Hiasan jenis="ular" className="-left-10 top-[44%] hidden h-[70px] w-[150px] lg:block lg:left-2 lg:h-[94px] lg:w-[200px]" />
      <Hiasan jenis="lepas" className="-left-5 top-[300px] h-[40px] w-[70px] rotate-[18deg] lg:left-5 lg:top-[330px] lg:h-[54px] lg:w-[96px]" />
      <Hiasan jenis="lepas" className="-right-5 top-[62%] h-[40px] w-[70px] rotate-[200deg] lg:right-6 lg:top-[56%] lg:h-[56px] lg:w-[100px]" />
      <Hiasan jenis="ular" className="-bottom-4 -right-14 h-[84px] w-[180px] lg:bottom-4 lg:right-0 lg:h-[130px] lg:w-[280px]" />
      <Hiasan jenis="daun" className="-left-10 bottom-20 h-[170px] w-[118px] -scale-x-100 lg:bottom-10 lg:left-2 lg:h-[250px] lg:w-[174px]" />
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
