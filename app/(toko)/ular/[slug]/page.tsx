import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GaleriUlar } from "@/components/GaleriUlar";
import { Hiasan } from "@/components/Hiasan";
import { PilStatus } from "@/components/PilStatus";
import { SalinLink } from "@/components/SalinLink";
import { TombolAksi } from "@/components/TombolAksi";
import { CekOngkir } from "@/components/transaksi/CekOngkir";
import { formatBerat, formatRupiah } from "@/lib/format";
import { repo } from "@/lib/repo";
import { repoTransaksi } from "@/lib/repo/transaksi";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = await repo.getUlarPublik((await params).slug);
  if (!u) return { title: "Ular tidak ditemukan" };
  const cover = u.media.find((m) => m.tipe === "foto")?.url;
  const deskripsi = `${u.morph} · ${u.jenis_kelamin} · ${formatBerat(u.berat_gram)} · ${formatRupiah(u.harga)}. ${u.status.label}.`;
  return {
    title: u.nama,
    description: deskripsi,
    openGraph: { title: u.nama, description: deskripsi, images: cover ? [{ url: cover }] : undefined },
  };
}

export default async function DetailUlar({ params }: Props) {
  const { slug } = await params;
  const [u, info] = await Promise.all([repo.getUlarPublik(slug), repoTransaksi.infoForm(slug)]);
  if (!u) notFound(); // slug tidak ada atau ular disembunyikan


  const tile: [string, string][] = [
    [u.jenis_kelamin, "Jenis kelamin"],
    ...(u.usia ? [[u.usia, "Usia"] as [string, string]] : []),
    [formatBerat(u.berat_gram), u.berat_diukur_pada ? `Berat · ${u.berat_diukur_pada}` : "Berat"],
    ...(u.asal ? [[u.asal, u.asal === "CB" ? "Captive bred" : "Wild caught"] as [string, string]] : []),
  ];
  const catatanStatus =
    u.status.kode === "po" ? (u.po_estimasi ? `Estimasi tersedia: ${u.po_estimasi}.` : null)
    : u.status.kode === "ditahan" ? "Sedang diproses pembeli lain. Bila tidak dibayar, ular kembali tersedia."
    : u.status.kode === "dibooking" ? `Sedang dibooking, tersisa ${u.status.sisaHari} hari.`
    : null;

  return (
    <div className="relative isolate overflow-x-clip">
      <Hiasan jenis="daun" className="-right-8 top-6 h-[200px] w-[140px] lg:-scale-x-100 lg:right-4 lg:top-10 lg:h-[300px] lg:w-[208px]" />
      <Hiasan jenis="lepas" className="-left-6 top-[46%] h-[44px] w-[78px] rotate-[24deg] lg:left-3 lg:top-[38%] lg:h-[60px] lg:w-[106px]" />
      <Hiasan jenis="lepas" className="hidden lg:bottom-24 lg:right-24 lg:block lg:h-[56px] lg:w-[100px] -rotate-[28deg]" />
      <Hiasan jenis="daun" className="-left-10 bottom-16 h-[170px] w-[118px] -scale-x-100 lg:scale-x-100 lg:bottom-10 lg:left-2 lg:h-[250px] lg:w-[174px]" />
      <div className="relative mx-auto max-w-[1280px] px-5 pb-[168px] pt-5 lg:px-10 lg:pb-16 lg:pt-8">
        <div className="mb-5 flex items-center justify-between">
          <Link href="/#katalog" aria-label="Kembali ke katalog" className="flex h-11 items-center gap-2 rounded-full border border-sand bg-putih-hangat pl-3 pr-4 text-[15px] text-mocha-900">
            <ArrowLeft size={18} strokeWidth={1.6} aria-hidden /> Katalog
          </Link>
          <SalinLink />
        </div>

        <div className="lg:grid lg:grid-cols-[7fr_5fr] lg:gap-14">
          <GaleriUlar media={u.media} alt={`${u.nama}, ${u.morph}`} />

          <div className="relative mt-6 lg:sticky lg:top-6 lg:mt-0 lg:self-start">
            <Hiasan jenis="lepas" className="right-2 top-[84px] h-[38px] w-[66px] -rotate-[20deg] lg:right-4 lg:top-[100px] lg:h-[44px] lg:w-[78px]" />
            <PilStatus status={u.status} solid />
            <h1 className="mt-4 font-display text-[40px] font-semibold leading-none lg:text-[56px]">{u.nama}</h1>
            <p className="mt-2 text-base text-mocha-700">{u.morph}{u.het_info ? ` · ${u.het_info}` : ""}</p>
            <p className="mt-4 text-2xl font-semibold lg:text-[28px]">{formatRupiah(u.harga)}</p>
            {catatanStatus && <p className="mt-3 text-[15px] text-mocha-700">{catatanStatus}</p>}

            <dl className={`mt-6 grid gap-2 ${tile.length >= 4 ? "grid-cols-4" : tile.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
              {tile.map(([nilai, label]) => (
                <div key={label} className="flex flex-col items-center justify-between rounded-[18px] border border-sand bg-putih-hangat px-2 py-3 text-center">
                  <dt className="mb-1 text-[11px] leading-tight text-mocha-700 lg:text-xs">{label}</dt>
                  <dd className="text-[15px] font-semibold leading-tight">{nilai}</dd>
                </div>
              ))}
            </dl>

            {u.deskripsi && (
              <section className="mt-6" aria-labelledby="tentang">
                <h2 id="tentang" className="font-display text-2xl font-semibold">Tentang ular ini</h2>
                <p className="mt-2 whitespace-pre-line text-base leading-[1.7] text-mocha-700">{u.deskripsi}</p>
              </section>
            )}

            {info && <CekOngkir wilayah={info.wilayah} beratGram={u.berat_gram} wa={info.pengaturan.wa} namaUlar={u.nama} />}

            <div className="mt-8 hidden lg:block"><TombolAksi ular={u} /></div>
          </div>
        </div>
      </div>

      {/* bar tempel HP (DESIGN §3.12): harga + 3 tombol */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-sand bg-[rgba(255,253,249,.94)] px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-[18px] lg:hidden">
        <div className="mb-2.5 flex items-baseline justify-between">
          <p className="text-base font-semibold">{formatRupiah(u.harga)}</p>
          <p className="text-xs text-mocha-700">{u.status.label}</p>
        </div>
        <TombolAksi ular={u} baris />
      </div>
    </div>
  );
}
