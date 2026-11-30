import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { KartuUlar } from "@/components/KartuUlar";
import { KatalogKontrol } from "@/components/KatalogKontrol";
import { FotoKosong } from "@/components/FotoKosong";
import { hitungJumlahStatus, ke_query, parseFilter, PER_HALAMAN, terapkanFilter } from "@/lib/katalog";
import { linkWA } from "@/lib/format";
import { repo } from "@/lib/repo";

export const metadata: Metadata = {
  title: "Katalog",
  description: "Semua ball python Presiden Ball Phyton: ready, PO, dibooking. Filter berdasarkan status, jenis kelamin, morph, dan harga.",
};

export default async function Katalog({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = parseFilter(await searchParams);
  const [semua, settings] = await Promise.all([repo.listUlarPublik(), repo.getSettingsPublik()]);
  const cocok = terapkanFilter(semua, f);
  const tampil = cocok.slice(0, f.n);
  const jumlah = hitungJumlahStatus(semua);
  const morphList = [...new Set(semua.map((u) => u.morph))].sort((a, b) => a.localeCompare(b));
  const adaFilter = !!(f.q || f.jk || f.morph || f.harga || f.status !== "semua");

  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-8 pt-12 lg:px-10 lg:pt-10">
      <Suspense>
        <KatalogKontrol filter={f} morphList={morphList} jumlah={jumlah} tampil={tampil.length} cocok={cocok.length} />
      </Suspense>

      {semua.length === 0 ? (
        <Kosong ikon judul="Belum ada ular" isi="Tanya stok terbaru lewat WhatsApp.">
          <a href={linkWA(settings.wa, settings.pesan_wa_default)} className="tombol-tekan rounded-pil px-8 py-4 font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Chat WA</a>
        </Kosong>
      ) : cocok.length === 0 ? (
        <Kosong ikon judul="Tidak ada ular yang cocok" isi="Coba ubah atau hapus sebagian filter.">
          {adaFilter && <Link href="/katalog" className="tombol-tekan rounded-pil border border-mocha-900 px-8 py-[15px] font-medium">Reset filter</Link>}
        </Kosong>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-3 lg:mt-0 lg:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] lg:gap-x-6 lg:gap-y-11">
            {tampil.map((u, i) => <KartuUlar key={u.id} ular={u} prioritas={i < 8} />)}
          </div>
          <div className="mt-10 flex flex-col items-center gap-4 lg:mt-14">
            <p className="hidden text-sm text-mocha-700 lg:block">Menampilkan {tampil.length} dari {cocok.length} ular</p>
            {cocok.length > tampil.length && (
              <Link href={`/katalog${ke_query({ ...f, n: f.n + PER_HALAMAN })}`} scroll={false} className="tombol-tekan rounded-pil border border-mocha-900 px-10 py-[15px] text-base font-medium">Muat lagi</Link>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function Kosong({ judul, isi, children }: { ikon?: boolean; judul: string; isi: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto mt-10 flex max-w-[360px] flex-col items-center gap-3 text-center">
      <div className="h-24 w-24 overflow-hidden rounded-full"><FotoKosong teks={false} /></div>
      <p className="font-display text-[28px] font-semibold leading-tight">{judul}</p>
      <p className="text-mocha-700">{isi}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}
