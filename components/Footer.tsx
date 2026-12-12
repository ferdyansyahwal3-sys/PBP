import Link from "next/link";
import { TombolPasang } from "./akun/PopupPasang";
import { tampilNomorWA } from "@/lib/format";
import { Logo } from "./Logo";

/** Footer tipis satu baris, tanpa blok gelap (DESIGN §3.4). */
export function Footer({ wa, instagram }: { wa: string; instagram: string | null }) {
  return (
    <footer className="mx-auto flex max-w-[1280px] flex-wrap justify-between gap-x-7 gap-y-4 px-5 pb-[132px] pt-8 text-sm text-mocha-700 lg:px-10 lg:pb-11 lg:pt-10 lg:text-[15px]">
      <div className="flex items-center gap-3.5">
        <Logo tinggi={24} />
        <span>© {new Date().getFullYear()} Presiden Ball Phyton</span>
      </div>
      <nav aria-label="Tautan footer" className="flex flex-wrap gap-x-5 gap-y-3 lg:gap-x-6">
        <Link href="/katalog" className="tautan">Katalog</Link>
        <Link href="/pesanan" className="tautan">Lacak pesanan</Link>
        <Link href="/faq" className="tautan">FAQ</Link>
        <Link href="/faq#booking" className="tautan">Aturan booking</Link>
        <TombolPasang ikon={false} className="tautan" />
        <a href={`https://wa.me/${wa}`} className="tautan">WA {tampilNomorWA(wa)}</a>
        {instagram && <a href={instagram} className="tautan" rel="noopener">Instagram</a>}
      </nav>
    </footer>
  );
}
