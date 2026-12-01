import Link from "next/link";
import { Suspense } from "react";
import { CaraBeli } from "@/components/CaraBeli";
import { FotoKosong } from "@/components/FotoKosong";
import { Hiasan } from "@/components/Hiasan";
import { HeroKonsep3 } from "@/components/HeroKonsep3";
import { HeroKonsep4 } from "@/components/hero-k4/HeroKonsep4";
import { pilihBaruMasuk } from "@/components/hero-k4/pilih";
import { AjakanWA } from "@/components/konten/AjakanWA";
import { FaqRingkas } from "@/components/konten/FaqRingkas";
import { GaleriTerkirim } from "@/components/konten/GaleriTerkirim";
import { TestimoniBeranda } from "@/components/konten/TestimoniBeranda";
import { KartuUlar } from "@/components/KartuUlar";
import { KatalogKontrol } from "@/components/KatalogKontrol";
import { hitungJumlahStatus, ke_query, parseFilter, PER_HALAMAN, pilihUnggulan, terapkanFilter } from "@/lib/katalog";
import { linkWA } from "@/lib/format";
import { repo } from "@/lib/repo";

export default async function Beranda({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = parseFilter(await searchParams);
  const [semua, konten, settings] = await Promise.all([repo.listUlarPublik(), repo.getKontenBeranda(), repo.getSettingsPublik()]);
  const cocok = terapkanFilter(semua, f);
  const tampil = cocok.slice(0, f.n);
  const jumlah = hitungJumlahStatus(semua);
  const morphList = [...new Set(semua.map((u) => u.morph))].sort((a, b) => a.localeCompare(b));
  const adaFilter = !!(f.q || f.jk || f.morph || f.harga || f.status !== "semua");
  const wa = linkWA(settings.wa, settings.pesan_wa_default);
  const k4 = settings.tema_tampilan === "konsep4";
  const unggulan = pilihUnggulan(semua);
  return (
    <>
      {/* hiasan daun/ular: garis tipis, opasitas rendah, hanya di tepi (permintaan Ferdy) */}
      <div className="relative isolate overflow-x-clip">
      {k4 ? (
        <HeroKonsep4 konten={konten} unggulan={unggulan[0]} baru={pilihBaruMasuk(semua, unggulan[0])} />
      ) : (
        <>
          <Hiasan jenis="daun" sisi="kanan" className="-right-10 top-2 h-[190px] w-[132px] lg:right-2 lg:top-6 lg:h-[300px] lg:w-[208px]" />
          <Hiasan jenis="lepas" className="-left-5 top-[470px] h-[40px] w-[70px] rotate-[18deg] lg:left-5 lg:top-[440px] lg:h-[54px] lg:w-[96px]" />
          <HeroKonsep3 konten={konten} unggulan={unggulan} />
        </>
      )}

      {/* Katalog = satu dengan Beranda (permintaan Ferdy 2026-11-30): cari, filter, urut, muat lagi, semua di sini */}
      <section id="katalog" className="relative mx-auto max-w-[1280px] scroll-mt-4 px-5 pb-8 pt-12 lg:px-10 lg:pt-8" aria-label="Katalog">
        <Hiasan jenis="daun" sisi="kiri" className="-left-12 top-32 hidden h-[260px] w-[180px] lg:block xl:-left-20" />
        <Suspense>
          <KatalogKontrol filter={f} morphList={morphList} jumlah={jumlah} tampil={tampil.length} cocok={cocok.length} />
        </Suspense>

        {semua.length === 0 ? (
          <Kosong judul="Belum ada ular" isi="Tanya stok terbaru lewat WhatsApp.">
            <a href={wa} className="tombol-tekan rounded-pil px-8 py-4 font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Chat WA</a>
          </Kosong>
        ) : cocok.length === 0 ? (
          <Kosong judul="Tidak ada ular yang cocok" isi="Coba ubah atau hapus sebagian filter.">
            {adaFilter && <Link href="/#katalog" className="tombol-tekan rounded-pil border border-mocha-900 px-8 py-[15px] font-medium">Reset filter</Link>}
          </Kosong>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-3 lg:mt-0 lg:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] lg:gap-x-6 lg:gap-y-11">
              {tampil.map((u, i) => <KartuUlar key={u.id} ular={u} prioritas={i < 4} />)}
            </div>
            <div className="mt-10 flex flex-col items-center gap-4 lg:mt-14">
              <p className="text-sm text-mocha-700">Menampilkan {tampil.length} dari {cocok.length} ular</p>
              {cocok.length > tampil.length && (
                <Link href={`/${ke_query({ ...f, n: f.n + PER_HALAMAN })}#katalog`} scroll={false} className="tombol-tekan rounded-pil border border-mocha-900 px-10 py-[15px] text-base font-medium">Muat lagi</Link>
              )}
            </div>
          </>
        )}
        <Hiasan jenis="lepas" className="-left-4 top-[52%] h-[38px] w-[66px] rotate-[160deg] lg:left-auto lg:right-3 lg:top-[56%] lg:h-[50px] lg:w-[90px] lg:rotate-[24deg]" />
        <Hiasan jenis="lepas" className="-right-5 top-[30%] h-[40px] w-[70px] rotate-[200deg] lg:right-6 lg:top-[26%] lg:h-[56px] lg:w-[100px]" />
        <Hiasan jenis="lepas" className="-left-5 bottom-[22%] h-[44px] w-[78px] -rotate-[20deg] lg:bottom-[18%] lg:left-4 lg:h-[60px] lg:w-[106px]" />
        <Hiasan jenis="ular" className="-bottom-6 -right-16 h-[84px] w-[180px] lg:-bottom-8 lg:right-0 lg:h-[130px] lg:w-[280px]" />
      </section>
      </div>

      <CaraBeli konten={konten} wa={settings.wa} />
      {/* Urutan PRD §4.2: Testimoni, Galeri terkirim, FAQ ringkas, Penutup. Tiga pertama otomatis hilang bila datanya kosong. */}
      <TestimoniBeranda />
      <GaleriTerkirim />
      <FaqRingkas />
      <section className="mx-auto max-w-[1280px] px-5 pb-6 lg:px-10" aria-label="Penutup">
        <AjakanWA judul="Ada yang mau ditanyakan? Chat saja." wa={settings.wa} pesan={settings.pesan_wa_default} />
      </section>
    </>
  );
}

function Kosong({ judul, isi, children }: { judul: string; isi: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto mt-10 flex max-w-[360px] flex-col items-center gap-3 text-center">
      <div className="h-24 w-24 overflow-hidden rounded-full"><FotoKosong teks={false} /></div>
      <p className="font-display text-[28px] font-semibold leading-tight">{judul}</p>
      <p className="text-mocha-700">{isi}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}
