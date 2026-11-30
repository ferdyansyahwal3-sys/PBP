import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { linkWA } from "@/lib/format";
import type { KontenBeranda } from "@/lib/types";

/** Blok "Cara beli" varian Konsep 4: isi sama dengan CaraBeli, tapi tepi kiri-kanan blok disejajarkan dengan Katalog (max 1280, gutter HP 20 / desktop 40). */
export function CaraBeliK4({ konten, wa }: { konten: KontenBeranda; wa: string }) {
  const lingkaran = "pointer-events-none absolute rounded-full border border-[rgba(255,253,249,.45)]";
  const geser = ["", "lg:ml-14", "lg:ml-28"]; // HP: rata kiri-kanan (permintaan Ferdy); turun miring hanya di desktop
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-12 lg:px-10 lg:pt-[72px]">
      <div
        className="cara-beli-bg relative overflow-hidden rounded-blok-hp p-[18px] pt-7 lg:flex lg:flex-wrap lg:gap-14 lg:rounded-blok lg:px-[72px] lg:py-20"
      >
        <span className={`${lingkaran} -right-[90px] -top-[90px] h-[240px] w-[240px] lg:-right-[120px] lg:-top-[140px] lg:h-[520px] lg:w-[520px]`} aria-hidden />
        <span className={`${lingkaran} hidden h-[360px] w-[360px] border-[rgba(255,253,249,.35)] lg:-right-10 lg:-top-[60px] lg:block`} aria-hidden />

        <div className="relative flex flex-col gap-3 lg:flex-[1_1_360px] lg:gap-[22px]">
          <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">Cara beli</p>
          <h2 className="font-display text-[38px] font-medium leading-[.98] lg:text-[68px] lg:leading-[.95]">
            {konten.cara_judul_awal}
            <em className="text-mocha-500 lg:text-mocha-900">{konten.cara_judul_miring}</em>
            {konten.cara_judul_akhir}
          </h2>
          <p className="hidden max-w-[380px] text-[17px] leading-[1.7] text-teks-langkah-2 lg:block">{konten.cara_deskripsi}</p>
          <div className="hidden items-center gap-3 lg:flex">
            <Link href="/faq#booking" className="tombol-tekan rounded-pil px-7 py-4 text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}>
              Baca aturan booking
            </Link>
            <a href={linkWA(wa, "Halo Presiden Ball Phyton, saya mau tanya cara beli.")} className="tautan flex items-center gap-2 px-2 py-4 text-base">
              Tanya via WA <ArrowRight size={16} strokeWidth={1.8} aria-hidden />
            </a>
          </div>
        </div>

        <ol className="relative mt-5 flex flex-col gap-2.5 lg:mt-0 lg:flex-[1.25_1_480px] lg:gap-4">
          {konten.langkah.map((l, i) => (
            <li
              key={l.judul}
              className={`${geser[i] ?? ""} flex items-center gap-3.5 rounded-langkah-hp bg-[rgba(255,253,249,.82)] px-[18px] py-3.5 shadow-langkah-hp lg:gap-[22px] lg:rounded-langkah lg:bg-[rgba(255,253,249,.80)] lg:px-7 lg:py-[22px] lg:shadow-langkah lg:backdrop-blur-[18px]`}
            >
              <span className="font-display text-4xl font-medium italic leading-none text-mocha-500 lg:text-[56px]" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-[15px] font-medium lg:text-[19px]">{l.judul}</h3>
                <p className="mt-0.5 text-[13px] leading-[1.45] text-teks-langkah lg:text-[15px] lg:leading-[1.55]">{l.isi}</p>
              </div>
            </li>
          ))}
        </ol>

        <Link href="/faq#booking" className="relative mt-3.5 block rounded-pil bg-krem p-[15px] text-center text-base font-medium text-mocha-900 lg:hidden">
          Baca aturan booking
        </Link>
      </div>
    </section>
  );
}
