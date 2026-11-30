import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { getFaqBeranda } from "@/lib/repo/konten";
import { AkordeonFaq } from "./AkordeonFaq";
import { JudulBagian } from "./JudulBagian";

/** Bagian Beranda: FAQ ringkas (yang ditandai admin, maks 4) + link ke /faq. Kosong → tidak tampil. Dipasang chat web utama. */
export async function FaqRingkas() {
  const f = await getFaqBeranda();
  if (f.length === 0) return null;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-14 lg:px-10 lg:pt-[88px]" aria-label="FAQ ringkas">
      <JudulBagian eyebrow="FAQ">Pertanyaan <em className="text-mocha-500">umum</em>.</JudulBagian>
      <div className="lg:max-w-[880px]">
        <AkordeonFaq items={f.map(({ id, pertanyaan, jawaban }) => ({ id, pertanyaan, jawaban }))} />
        <Link href="/faq" className="tautan mt-6 inline-flex items-center gap-2 py-3 text-base font-medium">
          Lihat semua pertanyaan <ArrowRight size={16} strokeWidth={1.8} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
