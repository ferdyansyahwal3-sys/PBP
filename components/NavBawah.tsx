"use client";
import { Dna, House, LayoutGrid, Leaf, MessageCircle, PackageSearch } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { linkWA } from "@/lib/format";

/**
 * Navigasi bawah HP, gaya KelolaKelas (permintaan Ferdy 2026-11-30): pil melayang hanya ikon,
 * tab aktif diberi batang cahaya di tepi atas + sorot ke bawah yang meluncur antar tab;
 * digulir ke bawah menu mengecil, digulir ke atas membesar lagi. Warna tetap palet PBP.
 * Disembunyikan di Order/Booking/Tagihan dan Detail ular (bar tombol aksi menempel di bawah menggantikannya).
 */
export function NavBawah({ wa, pesan }: { wa: string; pesan: string }) {
  const path = usePathname();
  const [kecil, setKecil] = useState(false);

  useEffect(() => {
    let terakhir = window.scrollY;
    const f = () => {
      const y = window.scrollY, d = y - terakhir;
      if (Math.abs(d) < 8) return;
      setKecil(d > 0 && y > 48);
      terakhir = y;
    };
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  if (/^\/(order|booking|tagihan|ular)\//.test(path)) return null;
  const item = [
    { href: "/", label: "Beranda", Ikon: House, aktif: path === "/" },
    { href: "/katalog", label: "Katalog", Ikon: LayoutGrid, aktif: path.startsWith("/katalog") },
    { href: "/kalkulator-gen", label: "Kalkulator gen", Ikon: Dna, aktif: path.startsWith("/kalkulator-gen") },
    { href: "/perawatan", label: "Perawatan", Ikon: Leaf, aktif: path.startsWith("/perawatan") },
    { href: "/pesanan", label: "Lacak pesanan", Ikon: PackageSearch, aktif: path.startsWith("/pesanan") },
  ];
  const idx = item.findIndex((i) => i.aktif);
  return (
    <nav className="nav-pbp" data-kecil={kecil ? "ya" : "tidak"} aria-label="Navigasi bawah" style={{ "--i": Math.max(idx, 0), "--n": item.length + 1 } as React.CSSProperties}>
      {idx >= 0 && <span className="nav-lampu" aria-hidden><i className="nav-bar" /><i className="nav-sorot" /></span>}
      {item.map(({ href, label, Ikon, aktif }) => (
        <Link key={href} href={href} className="nav-item" aria-label={label} title={label} aria-current={aktif ? "page" : undefined}>
          <Ikon strokeWidth={1.7} aria-hidden />
        </Link>
      ))}
      <a href={linkWA(wa, pesan)} className="nav-item" aria-label="Chat WA" title="Chat WA">
        <MessageCircle strokeWidth={1.7} aria-hidden />
      </a>
    </nav>
  );
}
