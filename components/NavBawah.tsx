"use client";
import { LayoutGrid, MessageCircle, PackageSearch, House } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { linkWA } from "@/lib/format";

/** Navigasi bawah HP: kapsul kaca gelap mengambang (DESIGN §3.3). Disembunyikan di Order/Booking/Tagihan. */
export function NavBawah({ wa, pesan }: { wa: string; pesan: string }) {
  const path = usePathname();
  if (/^\/(order|booking|tagihan)\//.test(path)) return null;

  const item = [
    { href: "/", label: "Beranda", Ikon: House, aktif: path === "/" },
    { href: "/katalog", label: "Katalog", Ikon: LayoutGrid, aktif: path.startsWith("/katalog") || path.startsWith("/ular") },
    { href: "/pesanan", label: "Lacak pesanan", Ikon: PackageSearch, aktif: path.startsWith("/pesanan") },
  ];
  const dasar = "flex h-[58px] items-center justify-center rounded-pil";
  return (
    <nav
      aria-label="Navigasi bawah"
      className="kaca-gelap fixed bottom-6 left-1/2 z-10 flex h-[76px] w-[min(358px,calc(100%-32px))] -translate-x-1/2 items-center gap-1 rounded-pil p-2 shadow-nav lg:hidden"
    >
      {item.map(({ href, label, Ikon, aktif }) => (
        <Link
          key={href}
          href={href}
          aria-label={label}
          aria-current={aktif ? "page" : undefined}
          className={`${dasar} ${aktif ? "flex-[1.4] bg-krem text-mocha-900" : "flex-1 text-sand"}`}
        >
          <Ikon size={23} strokeWidth={1.6} aria-hidden fill={aktif && href === "/katalog" ? "currentColor" : "none"} />
        </Link>
      ))}
      <a href={linkWA(wa, pesan)} aria-label="Chat WA" className={`${dasar} flex-1 text-sand`}>
        <MessageCircle size={19} strokeWidth={1.6} aria-hidden />
      </a>
    </nav>
  );
}
