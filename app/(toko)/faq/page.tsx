import { Camera } from "lucide-react";
import type { Metadata } from "next";
import { AjakanWA } from "@/components/konten/AjakanWA";
import { DaftarFaq } from "@/components/konten/DaftarFaq";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { linkWA } from "@/lib/format";
import { repo } from "@/lib/repo";
import { getFaqs } from "@/lib/repo/konten";

export const metadata: Metadata = { title: "FAQ", description: "Pertanyaan umum soal garansi, pengiriman, pembayaran, booking, dan PO." };

export default async function Faq() {
  const [faqs, s] = await Promise.all([getFaqs(), repo.getSettingsPublik()]);
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-8 pt-12 lg:px-10 lg:pt-20">
      <KepalaHalaman eyebrow="FAQ" deskripsi="Garansi, pengiriman, pembayaran, aturan booking dan PO, sampai refund DP.">
        Pertanyaan <em className="text-mocha-500">umum</em>.
      </KepalaHalaman>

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
          <>
            <DaftarFaq items={faqs.map(({ id, pertanyaan, jawaban, kategori }) => ({ id, pertanyaan, jawaban, kategori }))} />
            <AjakanWA judul="Belum terjawab?" wa={s.wa} pesan="Halo Presiden Ball Phyton, saya punya pertanyaan." />
          </>
        )}
      </div>
    </section>
  );
}
