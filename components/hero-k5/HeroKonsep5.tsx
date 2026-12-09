import { ArrowRight, Camera, Search, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import type { KodeStatus, KontenBeranda, UlarPublik } from "@/lib/types";
import { Header } from "../Header";
import { Logo } from "../Logo";
import { PilStatus } from "../PilStatus";

const kaca = "border border-[rgba(253,243,221,.14)] bg-[rgba(253,243,221,.06)] backdrop-blur-[24px] backdrop-saturate-[1.4]";
const utama = "bg-[#FDF3DD] text-[#2A1B06]";
const sekunder = "border border-[rgba(253,243,221,.25)] bg-[rgba(253,243,221,.10)] text-[#FDF3DD]";
const tombol = "tombol-tekan flex items-center justify-center rounded-pil p-3.5 text-sm lg:text-[15px]";

const hijau = "bg-[rgba(160,184,98,.22)] text-[#DCE8B0]";
const karamel = "bg-[rgba(242,207,152,.18)] text-emas";
const netral = "bg-[rgba(253,243,221,.14)] text-[#FDF3DD]";
const WARNA: Record<KodeStatus, string> = { ready: hijau, po: karamel, po_dipesan: karamel, dibooking: netral, ditahan: netral, sold: netral };

/** Order + Booking versi gelap. Tujuan dan aturan status sama dengan `AksiHeroHP`. */
function Aksi({ ular }: { ular: UlarPublik }) {
  const k = ular.status.kode;
  if (k === "po") {
    return <Link href={`/order/${ular.slug}?tipe=po`} className={`${tombol} ${utama} font-semibold`}>Pesan PO</Link>;
  }
  const hidup = k === "ready";
  const mati = "cursor-not-allowed opacity-45";
  const order = (
    <>
      Order<span className="hidden lg:inline">&nbsp;sekarang</span>
    </>
  );
  return (
    <div className="flex gap-2 lg:gap-2.5">
      {hidup ? (
        <>
          <Link href={`/order/${ular.slug}`} className={`${tombol} ${utama} flex-[1.4] font-semibold`}>{order}</Link>
          <Link href={`/booking/${ular.slug}`} className={`${tombol} ${sekunder} flex-1 font-medium`}>Booking</Link>
        </>
      ) : (
        <>
          <span aria-disabled="true" className={`${tombol} ${sekunder} ${mati} flex-[1.4]`}>{order}</span>
          <span aria-disabled="true" className={`${tombol} ${sekunder} ${mati} flex-1`}>Booking</span>
        </>
      )}
    </div>
  );
}

/**
 * Hero Konsep 5 (tampil di admin sebagai "Konsep 3"; acuan aset/tampilan-baru/desain1-*.html):
 * blok cokelat tua selebar layar berisi header, teks di kiri dan kartu kaca ular unggulan.
 * Font tetap Cormorant + Jost seperti tema lain. Header bawaan layout disembunyikan di halaman ini.
 */
export function HeroKonsep5({ konten, unggulan, baru, wa, pesan }: { konten: KontenBeranda; unggulan?: UlarPublik; baru?: UlarPublik; wa: string; pesan: string }) {
  const foto = unggulan?.media.find((m) => m.tipe === "foto");
  const fotoBaru = baru?.media.find((m) => m.tipe === "foto");
  const bulat = "flex h-11 w-11 items-center justify-center rounded-pil";
  return (
    <section className="hero-k5 relative overflow-hidden rounded-b-[36px] pb-5 text-[#FDF3DD] lg:rounded-b-[48px] lg:pb-[72px]" aria-label="Pembuka" data-hero-k5>
      <style>{"body:has([data-hero-k5]) .latar-halaman>header{display:none}"}</style>
      <Header wa={wa} pesan={pesan} />
      <header className="flex items-center justify-between px-5 pt-4 lg:hidden">
        <Logo tinggi={26} />
        <div className="flex gap-1">
          <Link href="/akun" aria-label="Akun saya" className={bulat}><UserRound size={20} strokeWidth={1.6} aria-hidden /></Link>
          <Link href="/katalog?fokus=cari" aria-label="Cari ular" className={bulat}><Search size={20} strokeWidth={1.6} aria-hidden /></Link>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1280px] flex-col lg:flex-row lg:items-center lg:gap-14 lg:px-10 lg:pt-12">
        <div className="flex flex-col items-start gap-[18px] px-5 pt-10 lg:flex-[1.1_1_0] lg:gap-6 lg:p-0">
          <p className={`${kaca} rounded-pil px-3.5 py-[7px] text-xs font-medium text-emas lg:px-4 lg:py-2 lg:text-[13px]`}>{konten.eyebrow}</p>
          <h1 className="font-display text-[44px] font-semibold leading-[.95] tracking-[-0.5px] lg:text-[72px] lg:leading-[.95] lg:tracking-[-1px]">
            {konten.judul_awal} <em className="text-emas">{konten.judul_miring}</em>
            {konten.judul_akhir}
          </h1>
          <p className="max-w-[480px] text-[15px] leading-[1.6] text-[#CDB894] lg:text-lg">{konten.deskripsi}</p>
          <div className="hidden flex-wrap gap-3 lg:flex">
            <Link href="/katalog?status=ready" className={`tombol-tekan rounded-pil px-7 py-4 text-[15px] font-semibold ${utama}`}>Lihat yang ready</Link>
            <Link href="/faq#booking" className={`tombol-tekan rounded-pil px-7 py-4 text-[15px] font-medium ${sekunder}`}>Cara booking</Link>
          </div>
        </div>

        {unggulan && (
          <div className="px-4 pt-6 lg:flex-[1_1_0] lg:p-0">
            <div className={`${kaca} hero-masuk rounded-[30px] p-2.5 lg:hidden`} style={{ ["--i" as string]: 1 }}>
              <Link
                href={`/ular/${unggulan.slug}`}
                className="relative block aspect-[4/3] overflow-hidden rounded-[22px] border border-[rgba(253,243,221,.08)] lg:aspect-[16/10] lg:rounded-kaca-dalam"
                style={{ background: "linear-gradient(160deg,rgba(253,243,221,.16) 0%,rgba(190,122,52,.10) 55%,rgba(253,243,221,.03) 100%)" }}
                aria-label={`${unggulan.nama}, lihat detail`}
              >
                {foto ? (
                  <Image src={foto.url} alt={`${unggulan.nama}, ${unggulan.morph}`} fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover" loading="eager" fetchPriority="high" />
                ) : (
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-[#CDB894]">
                    <Camera size={26} strokeWidth={1.4} aria-hidden />
                    <span className="text-xs lg:text-[13px]">Foto ular unggulan</span>
                  </span>
                )}
              </Link>
              <div className="flex flex-col gap-2.5 px-2.5 pb-2 pt-4 lg:gap-3 lg:px-3.5 lg:pb-2.5 lg:pt-5">
                <span className={`self-start rounded-pil px-3 py-1.5 text-[11px] font-semibold lg:text-xs ${WARNA[unggulan.status.kode]}`}>{unggulan.status.label} · unggulan minggu ini</span>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 className="font-display text-[34px] font-semibold leading-none lg:text-[44px]">
                    <Link href={`/ular/${unggulan.slug}`}>{unggulan.nama}</Link>
                  </h2>
                  <span className="text-base font-semibold lg:text-[22px]">{formatRupiah(unggulan.harga)}</span>
                </div>
                <p className="text-[13px] text-[#CDB894] lg:text-sm">{[unggulan.jenis_kelamin, unggulan.het_info, `${unggulan.berat_gram} g`].filter(Boolean).join(" · ")}</p>
                <div className="mt-1"><Aksi ular={unggulan} /></div>
              </div>
            </div>

            {/* desktop: kartu kaca terang seperti Konsep 2 (kartu unggulan + kartu kecil "Baru masuk") */}
            <div className="relative hidden lg:block lg:pl-9 lg:pt-9">
              <div className="kaca-terang hero-masuk rounded-kaca p-3 shadow-kaca" style={{ ["--i" as string]: 1 }}>
                <Link
                  href={`/ular/${unggulan.slug}`}
                  className="relative block aspect-[5/4] overflow-hidden rounded-kaca-dalam"
                  style={{ background: "var(--g-foto-unggulan)" }}
                  aria-label={`${unggulan.nama}, lihat detail`}
                >
                  {foto ? (
                    <Image src={foto.url} alt={`${unggulan.nama}, ${unggulan.morph}`} fill sizes="440px" className="object-cover" loading="eager" fetchPriority="high" />
                  ) : (
                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-[rgba(85,55,20,.4)]">
                      <Camera size={26} strokeWidth={1.2} aria-hidden />
                      <span className="text-[13px] tracking-[1px]">Foto ular unggulan</span>
                    </span>
                  )}
                  <span className="absolute right-3 top-3"><PilStatus status={unggulan.status} /></span>
                </Link>
                <div className="flex flex-wrap items-center justify-between gap-4 px-3 pb-2 pt-[18px] text-mocha-900">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[13px] text-mocha-700">Unggulan minggu ini</span>
                    <Link href={`/ular/${unggulan.slug}`} className="font-display text-[34px] font-semibold leading-[1.05]">{unggulan.nama}</Link>
                  </div>
                  <Link href={`/ular/${unggulan.slug}`} className="tombol-tekan flex items-center gap-2.5 rounded-pil py-2 pl-5 pr-2 text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}>
                    {formatRupiah(unggulan.harga)}
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-krem text-mocha-900"><ArrowRight size={16} strokeWidth={1.8} aria-hidden /></span>
                  </Link>
                </div>
              </div>
              {baru && (
                <Link href={`/ular/${baru.slug}`} className="kaca-terang hero-masuk absolute left-0 top-0 flex items-center gap-3 rounded-kaca-kecil py-3 pl-3 pr-[18px] text-mocha-900 shadow-baru" style={{ ["--i" as string]: 2 }}>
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
          </div>
        )}
      </div>
    </section>
  );
}
