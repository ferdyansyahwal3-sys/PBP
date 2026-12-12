import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CaraBeli } from "@/components/CaraBeli";
import type { PropsHiasan } from "@/components/Hiasan";
import { HeroKonsep3 } from "@/components/HeroKonsep3";
import { HeroKonsep4 } from "@/components/hero-k4/HeroKonsep4";
import { pilihBaruMasuk } from "@/components/hero-k4/pilih";
import { HeroKonsep5 } from "@/components/hero-k5/HeroKonsep5";
import { AjakanWA } from "@/components/konten/AjakanWA";
import { FaqRingkas } from "@/components/konten/FaqRingkas";
import { TestimoniBeranda } from "@/components/konten/TestimoniBeranda";
import { FotoMakanBeranda } from "@/components/transaksi/FotoMakanPembeli";
import { KartuUlar } from "@/components/KartuUlar";
import { Kosong } from "@/components/Kosong";
import { LatarHalaman } from "@/components/LatarHalaman";
import { JUMLAH_BERANDA, parseFilter, pilihUnggulan, terapkanFilter } from "@/lib/katalog";
import { linkWA } from "@/lib/format";
import { alamatSitus } from "@/lib/situs";
import { repo } from "@/lib/repo";
import { getFaqBeranda, getTestimoni } from "@/lib/repo/konten";

/** Daun di kanan hero dan kiri daftar ular, ular di kanan bawah. Semua di tepi. */
const LATAR: PropsHiasan[] = [
  { jenis: "daun", sisi: "kanan", className: "-right-10 top-2 h-[190px] w-[132px] lg:right-2 lg:top-6 lg:h-[300px] lg:w-[208px]" },
  { jenis: "lepas", className: "-left-5 top-[470px] h-[40px] w-[70px] rotate-[18deg] lg:left-5 lg:top-[440px] lg:h-[54px] lg:w-[96px]" },
  { jenis: "daun", sisi: "kiri", className: "-left-12 bottom-[30%] h-[170px] w-[118px] lg:h-[260px] lg:w-[180px] xl:-left-8" },
  { jenis: "lepas", className: "-right-5 bottom-[46%] h-[40px] w-[70px] rotate-[200deg] lg:right-6 lg:h-[56px] lg:w-[100px]" },
  { jenis: "ular", className: "right-1 bottom-0 h-[66px] w-[140px] lg:right-0 lg:h-[130px] lg:w-[280px]" },
];

/** Parameter lama katalog di Beranda (`/?status=po`, `/?fokus=cari`): pindahkan ke /katalog supaya link lama hidup. */
const PARAM_KATALOG = ["q", "status", "jk", "morph", "harga", "urut", "fokus"];

export default async function Beranda({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const lama = Object.entries(await searchParams).filter((e): e is [string, string] => PARAM_KATALOG.includes(e[0]) && typeof e[1] === "string");
  if (lama.length) redirect(`/katalog?${new URLSearchParams(lama)}`);

  // testimoni dan FAQ ikut diminta sekarang; komponennya di bawah memakai request yang sama (dedupe fetch React)
  const [semua, konten, settings] = await Promise.all([repo.listUlarPublik(), repo.getKontenBeranda(), repo.getSettingsPublik(), getTestimoni(), getFaqBeranda()]);
  const terbaru = terapkanFilter(semua, parseFilter({})).slice(0, JUMLAH_BERANDA);
  const wa = linkWA(settings.wa, settings.pesan_wa_default);
  const k4 = settings.tema_tampilan === "konsep4";
  const k5 = settings.tema_tampilan === "konsep5";
  const unggulan = pilihUnggulan(semua);
  return (
    <>
      {/* nama situs untuk hasil pencarian Google */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Presiden Ball Python", alternateName: "PBP", url: `${alamatSitus}/` }) }} />
      {/* hiasan daun/ular: garis tipis, opasitas rendah, hanya di tepi (permintaan Ferdy) */}
      <LatarHalaman susunan={LATAR}>
        {k5 ? (
          <HeroKonsep5 konten={konten} unggulan={unggulan[0]} />
        ) : k4 ? (
          <HeroKonsep4 konten={konten} unggulan={unggulan[0]} baru={pilihBaruMasuk(semua, unggulan[0])} />
        ) : (
          <HeroKonsep3 konten={konten} unggulan={unggulan} />
        )}

        <FotoMakanBeranda />

        {/* id="katalog" dipertahankan: link lama /#katalog tetap mendarat di daftar ular */}
        <section id="katalog" className="mx-auto max-w-[1280px] scroll-mt-4 px-5 pb-10 pt-12 lg:px-10 lg:pt-8" aria-labelledby="judul-terbaru">
          <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">Koleksi</p>
          <h2 id="judul-terbaru" className="mt-2 font-display text-[44px] font-medium leading-[.95] lg:text-[64px] lg:tracking-[-0.5px]">Baru masuk</h2>

          {terbaru.length === 0 ? (
            <Kosong judul="Belum ada ular" isi="Tanya stok terbaru lewat WhatsApp.">
              <a href={wa} className="tombol-tekan rounded-pil px-8 py-4 font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Chat WA</a>
            </Kosong>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-4 lg:mt-9 lg:gap-x-6 lg:gap-y-11">
                {terbaru.map((u, i) => <KartuUlar key={u.id} ular={u} prioritas={i < 4} sizes="(min-width:1024px) 280px, (min-width:768px) 25vw, 50vw" />)}
              </div>
              <div className="mt-10 flex justify-center lg:mt-14">
                <Link href="/katalog" className="tombol-tekan flex items-center gap-2 rounded-pil border border-mocha-900 px-10 py-[15px] text-base font-medium">
                  Lihat semua ({semua.length}) <ArrowRight size={16} strokeWidth={1.8} aria-hidden />
                </Link>
              </div>
            </>
          )}
        </section>
      </LatarHalaman>

      <CaraBeli konten={konten} wa={settings.wa} />
      {/* Urutan: Testimoni, FAQ ringkas, Penutup. Galeri "sudah terkirim" dibuang dari halaman publik (permintaan Ferdy 2026-12-01). Testimoni dan FAQ otomatis hilang bila datanya kosong. */}
      <TestimoniBeranda />
      <FaqRingkas />
      <section className="mx-auto max-w-[1280px] px-5 pb-6 lg:px-10" aria-label="Penutup">
        <AjakanWA judul="Ada yang mau ditanyakan? Chat saja." wa={settings.wa} pesan={settings.pesan_wa_default} />
      </section>
    </>
  );
}
