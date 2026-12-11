import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GaleriUlar } from "@/components/GaleriUlar";
import { Hiasan, type PropsHiasan } from "@/components/Hiasan";
import { GaransiRingkas } from "@/components/konten/GaransiRingkas";
import { HargaCoret } from "@/components/HargaCoret";
import { hargaTampil } from "@/lib/status";
import { InfoIndukPakan } from "@/components/ular/InfoIndukPakan";
import { LatarHalaman } from "@/components/LatarHalaman";
import { PilStatus } from "@/components/PilStatus";
import { SalinLink } from "@/components/SalinLink";
import { TombolAksi } from "@/components/TombolAksi";
import { CekOngkir } from "@/components/transaksi/CekOngkir";
import { formatBerat, formatRupiah } from "@/lib/format";
import { repo } from "@/lib/repo";
import { repoTransaksi } from "@/lib/repo/transaksi";
import { formatTanggal } from "@/lib/ular-info";

type Props = { params: Promise<{ slug: string }> };

// latar halaman ular: daun di tepi; ularnya diletakkan di samping label status (lihat di bawah)
const LATAR: PropsHiasan[] = [
  { jenis: "daun", sisi: "kanan", className: "-right-8 top-6 h-[200px] w-[140px] lg:right-4 lg:top-10 lg:h-[300px] lg:w-[208px]" },
  { jenis: "lepas", className: "-left-6 top-[46%] h-[44px] w-[78px] rotate-[24deg] lg:left-3 lg:top-[38%] lg:h-[60px] lg:w-[106px]" },
  { jenis: "lepas", className: "hidden lg:bottom-24 lg:right-24 lg:block lg:h-[56px] lg:w-[100px] -rotate-[28deg]" },
  { jenis: "daun", sisi: "kiri", className: "-left-10 bottom-16 h-[170px] w-[118px] lg:bottom-10 lg:left-2 lg:h-[250px] lg:w-[174px]" },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = await repo.getUlarPublik((await params).slug);
  if (!u) return { title: "Ular tidak ditemukan" };
  const cover = u.media.find((m) => m.tipe === "foto")?.url;
  const deskripsi = `${u.morph} · ${u.jenis_kelamin} · ${formatBerat(u.berat_gram)} ${hargaTampil(u) ? ` · ${formatRupiah(u.harga)}` : ""}. ${u.status.label}.`;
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
    ...(u.tanggal_lahir ? [[formatTanggal(u.tanggal_lahir), "Tanggal lahir"] as [string, string]] : []),
    [formatBerat(u.berat_gram), u.berat_diukur_pada ? `Berat · ${u.berat_diukur_pada}` : "Berat"],
    ...(u.asal ? [[u.asal, u.asal === "CB" ? "Captive bred" : "Wild caught"] as [string, string]] : []),
  ];
  const catatanStatus =
    u.status.kode === "po" ? (u.po_estimasi ? `Estimasi tersedia: ${u.po_estimasi}.` : null)
    : u.status.kode === "ditahan" ? "Sedang diproses pembeli lain. Bila tidak dibayar, ular kembali tersedia."
    : u.status.kode === "dibooking" ? `Sedang dibooking, tersisa ${u.status.sisaHari} hari.`
    : null;

  return (
    <LatarHalaman susunan={LATAR}>
      <div className="relative mx-auto max-w-[1280px] px-5 pb-[168px] pt-5 lg:px-10 lg:pb-16 lg:pt-8">
        <div className="mb-5 flex items-center justify-between">
          <Link href="/katalog" aria-label="Kembali ke katalog" className="flex h-11 items-center gap-2 rounded-full border border-sand bg-putih-hangat pl-3 pr-4 text-[15px] text-mocha-900">
            <ArrowLeft size={18} strokeWidth={1.6} aria-hidden /> Katalog
          </Link>
          <SalinLink />
        </div>

        <div className="lg:grid lg:grid-cols-[7fr_5fr] lg:grid-rows-[auto_1fr] lg:gap-x-14">
          <GaleriUlar media={u.media} alt={`${u.nama}, ${u.morph}`} />

          <div className="relative mt-6 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-start">
            <Hiasan jenis="ular" className="right-0 -top-3 h-[58px] w-[124px] lg:right-0 lg:-top-5 lg:h-[80px] lg:w-[170px]" />
            <PilStatus status={u.status} solid />
            <h1 className="mt-4 font-display text-[40px] font-semibold leading-none lg:text-[56px]">{u.nama}</h1>
            {(u.morph !== u.nama || u.het_info) && <p className="mt-2 text-base text-mocha-700">{[u.morph !== u.nama && u.morph, u.het_info].filter(Boolean).join(" · ")}</p>}
            {hargaTampil(u) && (
              <p className="mt-4 flex flex-wrap items-baseline gap-x-3 text-2xl font-semibold lg:text-[28px]">
                {formatRupiah(u.harga)}
                <HargaCoret ular={u} className="text-base lg:text-lg" />
              </p>
            )}
            {catatanStatus && <p className="mt-3 text-[15px] text-mocha-700">{catatanStatus}</p>}

            <dl className={`mt-6 grid grid-cols-2 gap-2 ${tile.length >= 4 ? "lg:grid-cols-4" : tile.length === 3 ? "lg:grid-cols-3" : ""}`}>
              {tile.map(([nilai, label]) => (
                <div key={label} className="flex flex-col items-center rounded-[18px] border border-sand bg-putih-hangat px-2 py-3 text-center">
                  <dt className="mb-1 text-[11px] leading-tight text-mocha-700 lg:text-xs">{label}</dt>
                  <dd className="flex flex-1 items-center text-[15px] font-semibold leading-tight">{nilai}</dd>
                </div>
              ))}
            </dl>

            {u.deskripsi && (
              <section className="mt-6" aria-labelledby="tentang">
                <h2 id="tentang" className="font-display text-2xl font-semibold">Tentang ular ini</h2>
                <p className="mt-2 whitespace-pre-line text-base leading-[1.7] text-mocha-700">{u.deskripsi}</p>
              </section>
            )}

            {u.minus_info && (
              <section className="mt-4 rounded-[18px] border border-bata/40 bg-putih-hangat px-5 py-4" aria-labelledby="minus">
                <h2 id="minus" className="text-xs font-semibold uppercase tracking-[2px] text-bata">Minus</h2>
                <p className="mt-1.5 whitespace-pre-line text-[15px] leading-[1.65]">{u.minus_info}</p>
              </section>
            )}

            {info && <div className="hidden lg:block"><CekOngkir wilayah={info.wilayah} mode={info.pengaturan.ongkir_mode} beratGram={u.berat_gram} wa={info.pengaturan.wa} namaUlar={u.nama} /></div>}

            <div className="mt-8 hidden lg:block"><TombolAksi ular={u} /></div>
          </div>

          {/* HP: lanjut di bawah info. Laptop: pindah ke kolom kiri di bawah galeri, supaya kolom kanan pendek dan tidak ada ruang kosong */}
          <div className="lg:col-start-1 lg:row-start-2 lg:mt-4">
            <InfoIndukPakan pakan={u.pakan} jenisPakan={u.pakan_jenis} betina={u.parent_betina} jantan={u.parent_jantan} />
            <GaransiRingkas />
            {info && <div className="lg:hidden"><CekOngkir wilayah={info.wilayah} mode={info.pengaturan.ongkir_mode} beratGram={u.berat_gram} wa={info.pengaturan.wa} namaUlar={u.nama} /></div>}
          </div>
        </div>
      </div>

      {/* bar tempel HP (DESIGN §3.12): harga + 3 tombol */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-sand bg-[rgba(255,253,249,.94)] px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-[18px] lg:hidden">
        <div className="mb-2.5 flex items-baseline justify-between">
          <p className="flex flex-wrap items-baseline gap-x-2 text-base font-semibold">{hargaTampil(u) ? <>{formatRupiah(u.harga)}<HargaCoret ular={u} className="text-[13px]" /></> : u.nama}</p>
          <p className="text-xs text-mocha-700">{u.status.label}</p>
        </div>
        <TombolAksi ular={u} baris />
      </div>
    </LatarHalaman>
  );
}
