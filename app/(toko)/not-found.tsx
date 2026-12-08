import Link from "next/link";
import { LatarHalaman } from "@/components/LatarHalaman";

export default function NotFound() {
  return (
    <LatarHalaman>
    <section className="mx-auto max-w-[1280px] px-5 pb-8 pt-16 max-lg:text-center lg:px-10 lg:pt-24">
      <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">404</p>
      <h1 className="mt-3 font-display text-[52px] font-semibold leading-[.95] lg:text-[92px]">Halaman tidak <em className="text-mocha-500">ditemukan</em>.</h1>
      <p className="mt-5 max-w-[440px] max-lg:mx-auto text-base leading-[1.65] text-mocha-700 lg:text-lg">Link-nya mungkin salah, atau ular ini sudah tidak ditampilkan.</p>
      <Link href="/katalog" className="tombol-tekan mt-8 inline-block rounded-pil px-8 py-[17px] text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Lihat katalog</Link>
    </section>
    </LatarHalaman>
  );
}
