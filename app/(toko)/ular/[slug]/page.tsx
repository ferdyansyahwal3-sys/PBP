import { MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GaleriUlar } from "@/components/GaleriUlar";
import { KartuUlar } from "@/components/KartuUlar";
import { PilStatus } from "@/components/PilStatus";
import { SalinLink } from "@/components/SalinLink";
import { formatBerat, formatRupiah, linkWA } from "@/lib/format";
import { repo } from "@/lib/repo";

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
  const [u, semua, s] = await Promise.all([repo.getUlarPublik(slug), repo.listUlarPublik(), repo.getSettingsPublik()]);
  if (!u) notFound(); // slug tidak ada atau ular disembunyikan

  const h = await headers();
  const asal = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const pesan = `Halo Presiden Ball Phyton, saya tertarik dengan ${u.nama} (${asal}/ular/${u.slug}). Masih tersedia?`;
  const wa = linkWA(s.wa, pesan);
  const lain = [...semua.filter((x) => x.id !== u.id && x.status.kode === "ready")]
    .sort((a, b) => Number(b.morph === u.morph) - Number(a.morph === u.morph))
    .slice(0, 4);

  const spesifikasi: [string, string | null][] = [
    ["Jenis kelamin", u.jenis_kelamin],
    ["Usia", u.usia],
    ["Berat", formatBerat(u.berat_gram) + (u.berat_diukur_pada ? ` (diukur ${u.berat_diukur_pada})` : "")],
    ["Asal", u.asal === "CB" ? "Captive bred" : u.asal === "WC" ? "Wild caught" : null],
    ["Status makan", u.status_makan],
  ];
  const badge = [u.asal, u.garansi, u.status_makan].filter(Boolean) as string[];
  const catatanStatus =
    u.status.kode === "po" ? (u.po_estimasi ? `Estimasi tersedia: ${u.po_estimasi}.` : null)
    : u.status.kode === "ditahan" ? "Sedang diproses pembeli lain. Bila tidak dibayar, ular kembali tersedia."
    : u.status.kode === "dibooking" ? `Sedang dibooking, tersisa ${u.status.sisaHari} hari.`
    : null;

  return (
    <div className="mx-auto max-w-[1280px] px-5 pb-[132px] pt-6 lg:px-10 lg:pb-8 lg:pt-8">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-mocha-700">
        <Link href="/katalog" className="tautan">Katalog</Link> <span aria-hidden>›</span> <span className="text-mocha-900">{u.nama}</span>
      </nav>

      <div className="lg:grid lg:grid-cols-[7fr_5fr] lg:gap-14">
        <GaleriUlar media={u.media} alt={`${u.nama}, ${u.morph}`} />

        <div className="mt-6 lg:sticky lg:top-6 lg:mt-0 lg:self-start">
          <PilStatus status={u.status} solid />
          <h1 className="mt-4 font-display text-[40px] font-semibold leading-none lg:text-[56px]">{u.nama}</h1>
          <p className="mt-2 text-base text-mocha-700">{u.morph}{u.het_info ? ` · ${u.het_info}` : ""}</p>
          <p className="mt-4 text-2xl font-semibold lg:text-[28px]">{formatRupiah(u.harga)}</p>
          {badge.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {badge.map((b) => <li key={b} className="rounded-pil border border-sand bg-putih-hangat px-3 py-1 text-[13px]">{b}</li>)}
            </ul>
          )}
          {catatanStatus && <p className="mt-4 text-[15px] text-mocha-700">{catatanStatus}</p>}

          <dl className="mt-6 text-[15px]">
            {spesifikasi.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-sand py-3">
                <dt className="text-mocha-700">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          {u.deskripsi && <p className="mt-6 whitespace-pre-line text-base leading-[1.7]">{u.deskripsi}</p>}

          {/* Tombol transaksi (Order/Booking/PO) dibuka di Fase 2–3; Fase 1 hanya WA. */}
          <div className="mt-8 hidden flex-col gap-3 lg:flex">
            <a href={wa} className="tombol-tekan flex items-center justify-center gap-2 rounded-pil px-8 py-[17px] text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}>
              <MessageCircle size={19} strokeWidth={1.6} aria-hidden /> Diskusi via WA
            </a>
            <SalinLink className="self-start px-2" />
          </div>
          <SalinLink className="mt-5 lg:hidden" />
        </div>
      </div>

      {lain.length > 0 && (
        <section className="mt-16 lg:mt-20" aria-labelledby="ular-lain">
          <h2 id="ular-lain" className="font-display text-4xl font-medium leading-none lg:text-[48px]">Ular lain</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-7 lg:grid-cols-4 lg:gap-x-6">
            {lain.map((x) => <KartuUlar key={x.id} ular={x} />)}
          </div>
        </section>
      )}

      {/* bar tempel HP (DESIGN §3.12) */}
      <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t border-sand bg-[rgba(255,253,249,.94)] px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-[18px] lg:hidden">
        <div>
          <p className="text-base font-semibold">{formatRupiah(u.harga)}</p>
          <p className="text-xs text-mocha-700">{u.status.label}</p>
        </div>
        <a href={wa} className="tombol-tekan flex items-center gap-2 rounded-pil px-7 py-3.5 text-[15px] font-medium text-krem" style={{ background: "var(--g-tombol)" }}>
          <MessageCircle size={18} strokeWidth={1.6} aria-hidden /> Diskusi via WA
        </a>
      </div>
    </div>
  );
}
