import { ArrowRight, Camera, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatRupiah, formatRupiahRingkas } from "@/lib/format";
import type { KontenBeranda, UlarPublik } from "@/lib/types";
import { Logo } from "../Logo";
import { PilStatus } from "../PilStatus";
import { AksiHeroHP } from "./AksiHeroHP";

const lingkaran = "pointer-events-none absolute rounded-full border border-[rgba(255,253,249,.45)]";
const kaca = "kaca-terang";

/**
 * Hero Konsep 4 (DESIGN §3.6, PRD §4.2): blok gradasi mocha gelap → emas.
 * Desktop: teks di kiri (zona gelap), kartu kaca ular unggulan + kartu kecil "Baru masuk" di kanan.
 * HP: blok atas melengkung dengan header kaca di dalamnya, teks, kartu unggulan + tombol Order/Booking.
 * Teks selalu di sisi kiri/atas yang gelap (kontras, DESIGN §1.2). Server component, satu DOM untuk dua ukuran.
 *
 * Props: `unggulan` = `pilihUnggulan(semua)[0]`, `baru` = `pilihBaruMasuk(semua, unggulan)` (./pilih).
 */
export function HeroKonsep4({ konten, unggulan, baru }: { konten: KontenBeranda; unggulan?: UlarPublik; baru?: UlarPublik }) {
  const foto = unggulan?.media.find((m) => m.tipe === "foto");
  const fotoBaru = baru?.media.find((m) => m.tipe === "foto");
  return (
    <section className="lg:px-6 lg:pt-2" aria-label="Pembuka" data-hero-k4>
      {/* header HP dari layout disembunyikan: K4 memakai header kaca di dalam blok (DESIGN §3.2) */}
      <style>{"body:has([data-hero-k4]) [data-header-hp]{display:none}"}</style>
      <div
        className={`bg-[image:var(--g-hero-k4-hp)] lg:bg-[image:var(--g-hero-k4-desktop)] relative overflow-hidden rounded-b-[36px] pb-[22px] lg:mx-auto lg:flex lg:max-w-[1360px] lg:flex-wrap lg:items-center lg:gap-14 lg:rounded-[44px] lg:py-[72px] lg:pl-[72px] lg:pr-16`}
      >
        <span className={`${lingkaran} -right-[110px] -top-20 h-[300px] w-[300px] lg:-right-[120px] lg:-top-[140px] lg:h-[520px] lg:w-[520px]`} aria-hidden />
        <span className={`${lingkaran} hidden h-[360px] w-[360px] border-[rgba(255,253,249,.35)] lg:-right-10 lg:-top-[60px] lg:block`} aria-hidden />

        {/* header kaca: hanya HP (di desktop header biasa dari layout) */}
        <header className="relative px-4 pt-3.5 lg:hidden">
          <div className={`${kaca} flex items-center justify-between rounded-pil py-1.5 pl-[18px] pr-1.5`}>
            <Logo tinggi={26} />
            <Link
              href="/?fokus=cari#katalog"
              aria-label="Cari ular"
              className="flex h-11 w-11 items-center justify-center rounded-pil text-krem"
              style={{ background: "var(--g-tombol)" }}
            >
              <Search size={20} strokeWidth={1.6} aria-hidden />
            </Link>
          </div>
        </header>

        <div className="relative flex flex-col gap-4 px-5 pt-9 lg:flex-[1.05_1_440px] lg:gap-[26px] lg:p-0">
          <p className="text-[11px] font-medium uppercase tracking-[3px] text-sand lg:text-xs">{konten.eyebrow}</p>
          <h1 className="font-display text-[52px] font-medium leading-[.95] tracking-[-0.8px] text-krem lg:text-[88px] lg:tracking-[-1.5px]">
            {konten.judul_awal} <em className="text-emas">{konten.judul_miring}</em>
            {konten.judul_akhir}
          </h1>
          <p className="max-w-[430px] text-[15px] leading-[1.65] text-linen lg:text-lg lg:leading-[1.7]">{konten.deskripsi}</p>
          <div className="hidden flex-wrap gap-3 lg:flex">
            <Link href="/?status=ready#katalog" scroll={false} className="tombol-tekan rounded-pil bg-krem px-8 py-[17px] text-base font-medium text-mocha-900">
              Lihat yang ready
            </Link>
            <Link
              href="/faq#booking"
              className="tombol-tekan rounded-pil border border-[rgba(255,253,249,.35)] bg-[rgba(255,253,249,.12)] px-[30px] py-[17px] text-base font-medium text-krem"
            >
              Cara booking
            </Link>
          </div>
        </div>

        {unggulan && (
          <div className="relative px-4 pt-6 lg:flex-[1_1_440px] lg:p-0 lg:pl-9 lg:pt-9">
            <div className={`${kaca} hero-masuk rounded-[30px] p-2.5 shadow-kaca-hp lg:rounded-kaca lg:p-3 lg:shadow-kaca`} style={{ ["--i" as string]: 1 }}>
              <Link
                href={`/ular/${unggulan.slug}`}
                className="relative block aspect-[4/3] overflow-hidden rounded-[22px] lg:aspect-[5/4] lg:rounded-kaca-dalam"
                style={{ background: "var(--g-foto-unggulan)" }}
                aria-label={`${unggulan.nama}, lihat detail`}
              >
                {foto ? (
                  <Image src={foto.url} alt={`${unggulan.nama}, ${unggulan.morph}`} fill sizes="(min-width:1024px) 440px, 100vw" className="object-cover" priority />
                ) : (
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-[rgba(85,55,20,.4)]">
                    <Camera size={26} strokeWidth={1.2} aria-hidden />
                    <span className="text-xs tracking-[1px] lg:text-[13px]">Foto ular unggulan</span>
                  </span>
                )}
                <span className="absolute left-3 top-3 lg:left-auto lg:right-3"><PilStatus status={unggulan.status} /></span>
              </Link>

              <div className="flex flex-col gap-2.5 px-2 pb-1.5 pt-3.5 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-4 lg:px-3 lg:pb-2 lg:pt-[18px]">
                <div className="flex items-end justify-between gap-2.5 lg:contents">
                  <div className="flex min-w-0 flex-col gap-px lg:gap-0.5">
                    <span className="text-xs text-mocha-700 lg:text-[13px]">Unggulan minggu ini</span>
                    <Link href={`/ular/${unggulan.slug}`} className="truncate font-display text-[30px] font-semibold leading-none lg:text-[34px]">
                      {unggulan.nama}
                    </Link>
                  </div>
                  {/* HP: harga ringkas (satu-satunya tempat, keputusan Ferdy 2026-11-30) */}
                  <span className="shrink-0 text-base font-semibold lg:hidden">{formatRupiahRingkas(unggulan.harga)}</span>
                  <Link
                    href={`/ular/${unggulan.slug}`}
                    className="tombol-tekan hidden items-center gap-2.5 rounded-pil py-2 pl-5 pr-2 text-base font-medium text-krem lg:flex"
                    style={{ background: "var(--g-tombol)" }}
                  >
                    {formatRupiah(unggulan.harga)}
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-krem text-mocha-900">
                      <ArrowRight size={16} strokeWidth={1.8} aria-hidden />
                    </span>
                  </Link>
                </div>
                <div className="lg:hidden"><AksiHeroHP ular={unggulan} /></div>
              </div>
            </div>

            {baru && (
              <Link
                href={`/ular/${baru.slug}`}
                className={`${kaca} hero-masuk absolute left-0 top-0 hidden items-center gap-3 rounded-kaca-kecil py-3 pl-3 pr-[18px] shadow-baru lg:flex`}
                style={{ ["--i" as string]: 2 }}
              >
                <span className="relative h-[50px] w-[50px] shrink-0 overflow-hidden rounded-[14px]" style={{ background: "var(--g-thumb-baru)" }}>
                  {fotoBaru && <Image src={fotoBaru.url} alt="" fill sizes="50px" className="object-cover" />}
                </span>
                <span className="flex flex-col gap-px">
                  <span className="text-xs text-mocha-700">Baru masuk</span>
                  <span className="text-[15px] font-medium">{baru.nama}</span>
                  <span className="text-sm font-semibold">{formatRupiah(baru.harga)}</span>
                </span>
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
