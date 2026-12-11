import { ArrowRight, Camera } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import { HargaCoret } from "./HargaCoret";
import { hargaTampil } from "@/lib/status";
import { formatTanggal } from "@/lib/ular-info";
import type { KontenBeranda, UlarPublik } from "@/lib/types";

const GRADASI = ["var(--g-kapsul-a)", "var(--g-kapsul-b)", "var(--g-kapsul-c)"];

/** Hero Konsep 3 (DESIGN §3.5): teks di kiri, tiga kapsul tinggi bergradasi (ular unggulan 1–3) di kanan. */
export function HeroKonsep3({ konten, unggulan }: { konten: KontenBeranda; unggulan: (UlarPublik | undefined)[] }) {
  return (
    <section className="relative mx-auto flex max-w-[1280px] flex-col px-5 pb-0 pt-10 lg:flex-row lg:items-center lg:gap-[72px] lg:px-10 lg:pb-[72px] lg:pt-[88px]">
      <div className="flex flex-col gap-5 max-lg:items-center max-lg:text-center lg:flex-[1.1_1_460px] lg:gap-7">
        <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">{konten.eyebrow}</p>
        <h1 className="font-display text-[40px] font-semibold leading-none tracking-[-0.5px] lg:text-[68px] lg:leading-[.95] lg:tracking-[-1px]">
          {konten.judul_awal} <em className="text-mocha-500">{konten.judul_miring}</em>
          {konten.judul_akhir}
        </h1>
        <p className="max-w-[440px] text-base leading-[1.65] text-mocha-700 lg:text-lg lg:leading-[1.7]">{konten.deskripsi}</p>
        <div className="hidden items-center gap-3.5 lg:flex">
          <Link href="/perawatan" className="tombol-tekan rounded-pil px-8 py-[17px] text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}>
            Cara merawat ular
          </Link>
          <Link href="/faq#booking" className="tautan flex items-center gap-2 px-2 py-[17px] text-base text-mocha-900">
            Cara booking <ArrowRight size={16} strokeWidth={1.8} aria-hidden />
          </Link>
        </div>
      </div>

      <div className="flex gap-3 pt-8 lg:flex-[1_1_440px] lg:gap-5 lg:pt-0">
        {[0, 1, 2].map((i) => {
          const u = unggulan[i];
          const foto = u?.media.find((m) => m.tipe === "foto");
          const terang = i === 1 || !!foto;
          const kapsul = (
            <>
              {foto ? (
                <>
                  <Image src={foto.url} alt="" fill sizes="(min-width:1024px) 200px, 33vw" className="object-cover" priority />
                  <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,transparent 55%,rgba(85,55,20,.55))" }} aria-hidden />
                  <span aria-hidden />
                </>
              ) : (
                <Camera size={26} strokeWidth={1.2} className="relative text-[rgba(85,55,20,.35)]" aria-hidden />
              )}
              {u && (
                <div className={`relative flex flex-col items-center gap-0.5 text-center ${terang ? "text-krem" : "text-mocha-900"}`}>
                  <span className="font-display text-[17px] font-semibold leading-none lg:text-2xl">{u.nama}</span>
                  <span className={`text-[11px] lg:text-[13px] ${i === 1 ? "text-linen" : ""}`}>{hargaTampil(u) ? formatRupiah(u.harga) : u.status.label}</span>
                  {hargaTampil(u) && <HargaCoret ular={u} className="text-[10px] leading-tight lg:text-xs" />}
                  {u.status.kode === "po" && u.po_estimasi_tanggal && <span className="text-[11px] leading-tight lg:text-[13px]">PO · estimasi {formatTanggal(u.po_estimasi_tanggal)}</span>}
                </div>
              )}
            </>
          );
          const kelas = `hero-masuk relative flex h-[260px] flex-1 flex-col items-center justify-between overflow-hidden rounded-pil px-2 pb-5 pt-[18px] shadow-kapsul lg:h-[470px] lg:px-3 lg:pb-8 lg:pt-7 ${
            i === 1 ? "" : "mt-7 lg:mt-12"
          }`;
          const gaya = { background: GRADASI[i], ["--i" as string]: i } as React.CSSProperties;
          return u ? (
            <Link key={i} href={`/ular/${u.slug}`} className={kelas} style={gaya} aria-label={[u.nama, hargaTampil(u) ? formatRupiah(u.harga) : u.status.label, hargaTampil(u) && u.harga_coret && `harga sebelumnya ${formatRupiah(u.harga_coret)}`, u.status.kode === "po" && u.po_estimasi_tanggal && `PO estimasi ${formatTanggal(u.po_estimasi_tanggal)}`].filter(Boolean).join(", ")}>
              {kapsul}
            </Link>
          ) : (
            <div key={i} className={kelas} style={gaya} aria-hidden>
              {kapsul}
            </div>
          );
        })}
      </div>

      <Link href="/perawatan" className="tombol-tekan mt-7 rounded-pil p-4 text-center text-base font-medium text-krem lg:hidden" style={{ background: "var(--g-tombol)" }}>
        Cara merawat ular
      </Link>
    </section>
  );
}
