"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/perawatan", label: "Perawatan" },
  { href: "/kalkulator-gen", label: "Kalkulator gen" },
  { href: "/faq", label: "FAQ" },
];

/** Menu header desktop; item aktif = garis bawah 1px (satu-satunya garis bawah yang boleh, DESIGN §7.1). */
export function MenuAktif() {
  const path = usePathname();
  const aktif = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <nav aria-label="Menu utama" className="flex items-center gap-5 whitespace-nowrap text-[15px] xl:gap-8">
      {MENU.map((m) => (
        <Link
          key={m.href}
          href={m.href}
          aria-current={aktif(m.href) ? "page" : undefined}
          className={`py-1.5 ${aktif(m.href) ? "border-b border-mocha-900 font-medium text-mocha-900" : "tautan text-mocha-700"}`}
        >
          {m.label}
        </Link>
      ))}
    </nav>
  );
}
