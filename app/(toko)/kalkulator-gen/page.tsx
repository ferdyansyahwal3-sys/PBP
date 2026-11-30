import type { Metadata } from "next";
import { KalkulatorGen } from "@/components/gen/KalkulatorGen";
import { genRepo } from "@/lib/repo/gen";

export const metadata: Metadata = {
  title: "Kalkulator gen",
  description: "Hitung perkiraan peluang morph anak ball python dari gen induk jantan dan betina, lengkap dengan penanda risiko letal.",
};

export default async function Page() {
  const data = await genRepo.ambilDataGen();
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-[132px] pt-12 lg:px-10 lg:pb-24 lg:pt-20">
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
  );
}
