import { Camera } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { Hiasan } from "@/components/Hiasan";
import { AjakanWA } from "@/components/konten/AjakanWA";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { TeksSederhana } from "@/components/konten/TeksSederhana";
import { linkWA } from "@/lib/format";
import { repo } from "@/lib/repo";
import { getPerawatan } from "@/lib/repo/konten";

export const metadata: Metadata = { title: "Cara merawat ular", description: "Panduan merawat ball python dari Presiden Ball Phyton." };

const tgl = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

export default async function Perawatan() {
  const [p, s] = await Promise.all([getPerawatan(), repo.getSettingsPublik()]);
  return (
    <div className="relative isolate overflow-x-clip">
      {/* hiasan garis tipis di tepi saja, tersebar sepanjang halaman; arah cabang sama dengan halaman ular (dari pojok ke tengah) */}
      <Hiasan jenis="daun" className="-right-8 top-6 h-[200px] w-[140px] lg:-scale-x-100 lg:right-4 lg:top-10 lg:h-[300px] lg:w-[208px]" />
      <Hiasan jenis="lepas" className="-left-6 top-[22%] h-[44px] w-[78px] rotate-[24deg] lg:left-3 lg:top-[26%] lg:h-[60px] lg:w-[106px]" />
      {/* HP: satu daun lepas di kanan tiap ±satu layar; desktop: cabang besar bergantian kiri/kanan */}
      <Hiasan jenis="lepas" className="-right-6 top-[44%] h-[40px] w-[70px] rotate-[200deg] lg:hidden" />
      <Hiasan jenis="daun" className="hidden lg:left-2 lg:top-[44%] lg:block lg:h-[250px] lg:w-[174px]" />
      <Hiasan jenis="lepas" className="-left-6 top-[64%] h-[40px] w-[70px] rotate-[18deg] lg:hidden" />
      <Hiasan jenis="daun" className="hidden lg:right-3 lg:top-[62%] lg:block lg:h-[250px] lg:w-[174px] lg:-scale-x-100" />
      <Hiasan jenis="lepas" className="-right-6 top-[82%] h-[44px] w-[78px] -rotate-[20deg] lg:right-24 lg:top-[88%] lg:h-[56px] lg:w-[100px] lg:-rotate-[28deg]" />
      <Hiasan jenis="daun" className="-left-10 bottom-16 h-[170px] w-[118px] -scale-x-100 lg:scale-x-100 lg:bottom-6 lg:left-2 lg:h-[250px] lg:w-[174px]" />
    <section className="relative mx-auto max-w-[1280px] px-5 pb-8 pt-12 lg:px-10 lg:pt-20">
      <KepalaHalaman eyebrow="Perawatan" deskripsi={p.bab.length ? "Kandang, suhu dan kelembapan, pakan, ganti kulit, sampai tanda sakit." : undefined}>
        Cara <em className="text-mocha-500">merawat</em> ularmu.
      </KepalaHalaman>

      {p.bab.length === 0 ? (
        <div className="mt-10 flex max-w-[420px] flex-col items-start gap-3 lg:mt-14">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full text-[rgba(85,55,20,.38)]" style={{ background: "var(--g-foto-kosong)" }}>
            <Camera size={26} strokeWidth={1.2} aria-hidden />
          </div>
          <p className="font-display text-[28px] font-semibold leading-tight">Panduannya sedang disiapkan</p>
          <p className="leading-[1.65] text-mocha-700">Sementara itu, tanya langsung soal perawatan lewat WhatsApp.</p>
          <a href={linkWA(s.wa, "Halo Presiden Ball Phyton, saya mau tanya cara merawat ular.")} className="tombol-tekan mt-2 rounded-pil px-8 py-[17px] text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}>
            Tanya via WA
          </a>
        </div>
      ) : (
        <div className="mt-8 lg:mt-14 lg:grid lg:grid-cols-[260px_1fr] lg:gap-16">
          <nav aria-label="Daftar isi" className="noscroll -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 lg:sticky lg:top-6 lg:m-0 lg:mb-0 lg:flex-col lg:gap-0 lg:self-start lg:overflow-visible lg:p-0">
            <p className="mb-3 hidden text-xs font-medium uppercase tracking-[3px] text-mocha-700 lg:block">Daftar isi</p>
            {p.bab.map((b, i) => (
              <a key={b.id} href={`#${b.id}`} className="tombol-tekan shrink-0 whitespace-nowrap rounded-pil border border-sand bg-putih-hangat px-5 py-2.5 text-[15px] lg:rounded-none lg:border-0 lg:border-b lg:bg-transparent lg:px-0 lg:py-3 lg:whitespace-normal lg:hover:text-mocha-500">
                <span className="hidden font-display italic text-mocha-500 lg:inline">{String(i + 1).padStart(2, "0")}&ensp;</span>{b.judul}
              </a>
            ))}
          </nav>
          <article className="flex max-w-[720px] flex-col gap-12 lg:gap-16">
            {p.bab.map((b, i) => (
              <section key={b.id} id={b.id} className="scroll-mt-6" aria-labelledby={`h-${b.id}`}>
                <p className="font-display text-4xl font-medium italic leading-none text-mocha-500 lg:text-[56px]" aria-hidden>{String(i + 1).padStart(2, "0")}</p>
                <h2 id={`h-${b.id}`} className="mb-5 mt-2 font-display text-[38px] font-medium leading-[.98] lg:text-[48px]">{b.judul}</h2>
                {b.gambar_url && (
                  <div className="relative mb-6 aspect-[4/3] overflow-hidden rounded-kartu-hp bg-linen lg:rounded-kartu">
                    <Image src={b.gambar_url} alt={b.gambar_alt ?? b.judul} fill sizes="(min-width:1024px) 720px, 100vw" className="object-cover" />
                  </div>
                )}
                <TeksSederhana isi={b.isi} />
              </section>
            ))}
            {p.diperbarui && <p className="text-sm text-mocha-700">Terakhir diperbarui {tgl.format(new Date(p.diperbarui))}.</p>}
          </article>
        </div>
      )}

      {p.bab.length > 0 && <AjakanWA judul="Masih bingung?" wa={s.wa} pesan="Halo Presiden Ball Phyton, saya mau tanya cara merawat ular." />}
    </section>
    </div>
  );
}
