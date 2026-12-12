import { Camera } from "lucide-react";
import type { Metadata } from "next";
import { AjakanWA } from "@/components/konten/AjakanWA";
import { DaftarFaq } from "@/components/konten/DaftarFaq";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { PeraturanGaransi } from "@/components/konten/PeraturanGaransi";
import { SopSampai } from "@/components/konten/SopSampai";
import { LatarHalaman } from "@/components/LatarHalaman";
import type { PropsHiasan } from "@/components/Hiasan";
import { linkWA } from "@/lib/format";
import { repo } from "@/lib/repo";
import { getFaqs } from "@/lib/repo/konten";

export const metadata: Metadata = { title: "FAQ", description: "Pertanyaan umum soal garansi, pengiriman, pembayaran, booking, dan PO." };

// latar FAQ: daun di pojok dan tepi, satu ular di bawah judul (desktop) / dekat penutup (HP)
const LATAR: PropsHiasan[] = [
  { jenis: "daun", sisi: "kanan", className: "-right-8 top-4 h-[180px] w-[126px] lg:right-4 lg:top-8 lg:h-[300px] lg:w-[208px]" },
  { jenis: "ular", className: "right-1 top-[27%] h-[66px] w-[140px] lg:right-0 lg:top-[21%] lg:h-[120px] lg:w-[260px]" },
  { jenis: "lepas", className: "-left-6 top-[48%] h-[44px] w-[78px] rotate-[24deg] lg:-left-12 lg:top-[46%] lg:h-[60px] lg:w-[106px]" },
  { jenis: "lepas", className: "-right-6 top-[73%] h-[40px] w-[70px] rotate-[200deg] lg:right-6 lg:h-[56px] lg:w-[100px]" },
  { jenis: "daun", sisi: "kiri", className: "-left-10 bottom-16 h-[170px] w-[118px] lg:bottom-10 lg:left-2 lg:h-[250px] lg:w-[174px]" },
];

const LOMPAT = [["#peraturan-garansi", "Peraturan garansi"], ["#sop-sampai", "Setelah ular sampai"]];

export default async function Faq() {
  const [faqs, s] = await Promise.all([getFaqs(), repo.getSettingsPublik()]);
  return (
    <LatarHalaman susunan={LATAR}>
    <section className="mx-auto max-w-[1280px] px-5 pb-8 pt-12 lg:px-10 lg:pt-20">
      <KepalaHalaman eyebrow="FAQ" deskripsi="Garansi, pengiriman, pembayaran, aturan booking dan PO, sampai refund.">
        Pertanyaan <em className="text-mocha-500">umum</em>.
      </KepalaHalaman>
      <nav aria-label="Di halaman ini" className="mt-6 flex flex-wrap gap-2">
        {LOMPAT.map(([href, label]) => (
          <a key={href} href={href} className="tombol-tekan rounded-pil border border-mocha-900 px-4 py-2.5 text-sm font-medium lg:px-5 lg:text-[15px]">{label}</a>
        ))}
      </nav>

      <div className="mt-8 lg:mt-12 lg:max-w-[880px]">
        {faqs.length === 0 ? (
          <div className="flex max-w-[420px] flex-col items-start gap-3">
            <div className="flex h-20 w-20 items-center justify-center rounded-full text-[rgba(85,55,20,.38)]" style={{ background: "var(--g-foto-kosong)" }}>
              <Camera size={26} strokeWidth={1.2} aria-hidden />
            </div>
            <p className="font-display text-[28px] font-semibold leading-tight">Belum ada pertanyaan</p>
            <p className="leading-[1.65] text-mocha-700">Tanya langsung lewat WhatsApp, kami jawab.</p>
            <a href={linkWA(s.wa, s.pesan_wa_default)} className="tombol-tekan mt-2 rounded-pil px-8 py-[17px] text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Tanya via WA</a>
          </div>
        ) : (
          <DaftarFaq items={faqs.map(({ id, pertanyaan, jawaban, kategori }) => ({ id, pertanyaan, jawaban, kategori }))} />
        )}
      </div>

      <div className="mt-14 flex flex-col gap-12 lg:mt-20 lg:gap-16">
        <PeraturanGaransi />
        <SopSampai className="lg:max-w-[880px]" />
      </div>
      <AjakanWA judul="Belum terjawab?" wa={s.wa} pesan="Halo Presiden Ball Python, saya punya pertanyaan." />
    </section>
    </LatarHalaman>
  );
}
