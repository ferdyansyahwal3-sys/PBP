import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { PropsHiasan } from "@/components/Hiasan";
import { KartuUlar } from "@/components/KartuUlar";
import { KatalogKontrol } from "@/components/KatalogKontrol";
import { Kosong } from "@/components/Kosong";
import { LatarHalaman } from "@/components/LatarHalaman";
import { linkWA } from "@/lib/format";
import { hitungJumlahStatus, ke_query, parseFilter, PER_HALAMAN, terapkanFilter } from "@/lib/katalog";
import { repo } from "@/lib/repo";

export const metadata: Metadata = {
  title: "Katalog ball python",
  description: "Semua ball python Presiden Ball Phyton: cari morph, saring rentang harga, urutkan termurah atau termahal.",
};

/** Daun di kiri atas dan kanan tengah, ular di kanan bawah. Semua di tepi, tidak menimpa kartu. */
const LATAR: PropsHiasan[] = [
  { jenis: "daun", sisi: "kanan", className: "-right-12 -top-3 h-[150px] w-[104px] lg:-right-4 lg:top-0 lg:hidden" },
  { jenis: "daun", sisi: "kiri", className: "-left-12 top-40 hidden h-[260px] w-[180px] lg:block xl:-left-6" },
  { jenis: "lepas", className: "-right-5 top-[34%] h-[40px] w-[70px] rotate-[200deg] lg:right-6 lg:top-[30%] lg:h-[56px] lg:w-[100px]" },
  { jenis: "daun", sisi: "kanan", className: "-right-12 top-[62%] h-[170px] w-[118px] lg:right-0 lg:h-[250px] lg:w-[174px]" },
  { jenis: "lepas", className: "-left-5 bottom-[16%] h-[44px] w-[78px] -rotate-[20deg] lg:left-4 lg:h-[60px] lg:w-[106px]" },
  { jenis: "ular", className: "-bottom-6 -right-16 h-[84px] w-[180px] lg:-bottom-8 lg:right-0 lg:h-[130px] lg:w-[280px]" },
];

export default async function Katalog({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = parseFilter(await searchParams);
  const [semua, settings] = await Promise.all([repo.listUlarPublik(), repo.getSettingsPublik()]);
  const cocok = terapkanFilter(semua, f);
  const tampil = cocok.slice(0, f.n);
  const jumlah = hitungJumlahStatus(semua);
  const morphList = [...new Set(semua.map((u) => u.morph))].sort((a, b) => a.localeCompare(b));
  const adaFilter = !!(f.q || f.jk || f.morph || f.harga || f.status !== "semua");
  const wa = linkWA(settings.wa, settings.pesan_wa_default);
  return (
    <LatarHalaman susunan={LATAR}>
      <section className="mx-auto min-h-[70vh] max-w-[1280px] px-5 pb-10 pt-8 lg:px-10 lg:pt-12" aria-label="Katalog">
        <Suspense>
          <KatalogKontrol filter={f} morphList={morphList} jumlah={jumlah} tampil={tampil.length} cocok={cocok.length} />
        </Suspense>

        {semua.length === 0 ? (
          <Kosong judul="Belum ada ular" isi="Tanya stok terbaru lewat WhatsApp.">
            <a href={wa} className="tombol-tekan rounded-pil px-8 py-4 font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Chat WA</a>
          </Kosong>
        ) : cocok.length === 0 ? (
          <Kosong judul="Tidak ada ular yang cocok" isi="Coba ubah atau hapus sebagian filter.">
            {adaFilter && <Link href="/katalog" className="tombol-tekan rounded-pil border border-mocha-900 px-8 py-[15px] font-medium">Reset filter</Link>}
          </Kosong>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-3 lg:mt-0 lg:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] lg:gap-x-6 lg:gap-y-11">
              {tampil.map((u, i) => <KartuUlar key={u.id} ular={u} prioritas={i < 4} />)}
            </div>
            <div className="mt-10 flex flex-col items-center gap-4 lg:mt-14">
              <p className="text-sm text-mocha-700">Menampilkan {tampil.length} dari {cocok.length} ular</p>
              {cocok.length > tampil.length && (
                <Link href={`/katalog${ke_query({ ...f, n: f.n + PER_HALAMAN })}`} scroll={false} className="tombol-tekan rounded-pil border border-mocha-900 px-10 py-[15px] text-base font-medium">Muat lagi</Link>
              )}
            </div>
          </>
        )}
      </section>
    </LatarHalaman>
  );
}
