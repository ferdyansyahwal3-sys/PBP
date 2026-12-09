import { ArrowLeft, UserRound } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { TipeOrder } from "@/lib/hitung/types";
import { repoAkun, sesiPembeli } from "@/lib/repo/akun";
import { repoTransaksi } from "@/lib/repo/transaksi";
import { FormTransaksi } from "./FormTransaksi";

/** Isi halaman /order/[slug] (+ ?tipe=po) dan /booking/[slug]. Ular tak lagi tersedia → pesan + kembali ke detail. */
export async function HalamanForm({ slug, tipe }: { slug: string; tipe: TipeOrder }) {
  const info = await repoTransaksi.infoForm(slug);
  if (!info) notFound();
  const bisa = tipe === "po" ? info.ular.status === "po" : info.ular.status === "ready";
  const pembeli = await sesiPembeli();
  const awal = pembeli ? await repoAkun.profil(pembeli.id) : null; // S6: terisi dari akun
  const judul = tipe === "booking" ? "Booking" : tipe === "po" ? "Pesan PO" : "Order";
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-16 pt-4 lg:px-10 lg:pb-20 lg:pt-10">
      <Link href={`/ular/${slug}`} className="mb-4 inline-flex h-11 lg:mb-6 items-center gap-2 rounded-full border border-sand bg-putih-hangat pl-3 pr-4 text-[15px]"><ArrowLeft size={18} strokeWidth={1.6} aria-hidden /> {info.ular.nama}</Link>
      <header className="mb-5 max-lg:text-center lg:mb-8">
        <p className="hidden text-xs font-medium uppercase tracking-[3px] text-mocha-700 lg:block">{tipe === "booking" ? "Amankan dengan DP" : tipe === "po" ? "Pesan di muka" : "Beli langsung"}</p>
        <h1 className="font-display text-[36px] font-semibold leading-none lg:mt-3 lg:text-[64px] lg:leading-[.95]">{judul}</h1>
      </header>
      {bisa && !pembeli && (
        <Link href={`/masuk?lanjut=${encodeURIComponent(tipe === "booking" ? `/booking/${slug}` : tipe === "po" ? `/order/${slug}?tipe=po` : `/order/${slug}`)}`} className="tombol-tekan mb-6 flex flex-col items-start gap-3 rounded-[22px] bg-linen px-5 py-4 text-[15px] lg:flex-row lg:items-center">
          <span className="flex flex-1 items-start gap-3">
            <UserRound size={20} strokeWidth={1.6} aria-hidden className="mt-0.5 shrink-0" />
            <span><b className="font-semibold">Sudah punya akun?</b> Masuk dulu, data dan alamatmu terisi otomatis. Tanpa akun juga bisa lanjut.</span>
          </span>
          <span className="shrink-0 pl-8 font-medium underline underline-offset-2 lg:pl-0">Masuk</span>
        </Link>
      )}
      {bisa ? <FormTransaksi info={info} tipe={tipe} awal={awal} /> : (
        <div className="max-w-[520px] rounded-[22px] border border-sand bg-putih-hangat p-6">
          <p className="font-display text-2xl font-semibold">Ular ini sedang tidak bisa dipesan</p>
          <p className="mt-2 text-[15px] leading-[1.6] text-mocha-700">Statusnya sudah berubah: sedang diproses pembeli lain, sudah dibooking, atau sudah terjual. Lihat halaman ular untuk status terbaru.</p>
          <Link href={`/ular/${slug}`} className="tombol-tekan mt-5 inline-block rounded-pil px-8 py-[15px] text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Kembali ke halaman ular</Link>
        </div>
      )}
    </section>
  );
}
