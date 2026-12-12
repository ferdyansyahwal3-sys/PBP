"use client";
import { Dna, EllipsisVertical, House, LayoutGrid, Leaf, MessageCircle, PackageSearch, Smartphone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PanduanPasang } from "./akun/PanduanPasang";
import { linkWA } from "@/lib/format";

/**
 * Navigasi bawah HP, gaya KelolaKelas (permintaan Ferdy 2026-11-30): pil melayang hanya ikon,
 * tab aktif diberi batang cahaya di tepi atas + sorot ke bawah yang meluncur antar tab;
 * digulir ke bawah menu mengecil, digulir ke atas membesar lagi. Warna tetap palet PBP.
 * Revisi 2: hanya 3 ikon + titik tiga; sisanya di pil vertikal kaca (aset/revisi-2/nav-titik-tiga.jpg),
 * gelap di tema konsep3 dan terang di konsep4.
 * Disembunyikan di Order/Booking/Tagihan dan Detail ular (bar tombol aksi menempel di bawah menggantikannya).
 */
export function NavBawah({ wa, pesan }: { wa: string; pesan: string }) {
  const path = usePathname();
  const [kecil, setKecil] = useState(false);
  // menu terbuka diikat ke halaman tempat dibuka, jadi pindah halaman otomatis menutupnya
  const [bukaDi, setBukaDi] = useState<string | null>(null);
  const buka = bukaDi === path;
  const [panduan, setPanduan] = useState(false);
  const tombol = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!buka) return;
    const luar = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !tombol.current?.contains(t)) setBukaDi(null);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setBukaDi(null); tombol.current?.focus(); }
    };
    document.addEventListener("pointerdown", luar);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", luar); document.removeEventListener("keydown", esc); };
  }, [buka]);

  useEffect(() => {
    let terakhir = window.scrollY;
    const f = () => {
      const y = window.scrollY, d = y - terakhir;
      if (Math.abs(d) < 8) return;
      setKecil(d > 0 && y > 48);
      setBukaDi(null);
      terakhir = y;
    };
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  if (/^\/(order|booking|tagihan|ular)\//.test(path)) return null;
  const utama = [
    { href: "/", label: "Beranda", Ikon: House, aktif: path === "/" },
    { href: "/katalog", label: "Katalog", Ikon: LayoutGrid, aktif: path.startsWith("/katalog") },
  ];
  const lain = [
    { href: "/kalkulator-gen", label: "Kalkulator gen", Ikon: Dna, aktif: path.startsWith("/kalkulator-gen") },
    { href: "/perawatan", label: "Perawatan", Ikon: Leaf, aktif: path.startsWith("/perawatan") },
    { href: "/pesanan", label: "Lacak pesanan", Ikon: PackageSearch, aktif: path.startsWith("/pesanan") },
  ];
  // slot: Beranda, Katalog, WA, titik tiga. Halaman di dalam menu menyalakan titik tiga.
  const diLain = lain.some((i) => i.aktif);
  const idx = diLain ? 3 : utama.findIndex((i) => i.aktif);
  return (
    <>
      <div ref={menu} id="nav-lain" className="nav-lain" data-buka={buka ? "ya" : "tidak"} inert={!buka} role="group" aria-label="Menu lainnya">
        {lain.map(({ href, label, Ikon, aktif }) => (
          <Link key={href} href={href} className="nav-lain-item" aria-label={label} title={label} aria-current={aktif ? "page" : undefined} onClick={() => setBukaDi(null)}>
            <Ikon strokeWidth={1.7} aria-hidden />
          </Link>
        ))}
        <button type="button" className="nav-lain-item" aria-label="Pasang di layar utama" title="Pasang di layar utama" onClick={() => { setBukaDi(null); setPanduan(true); }}>
          <Smartphone strokeWidth={1.7} aria-hidden />
        </button>
      </div>
      {panduan && <PanduanPasang onTutup={() => setPanduan(false)} />}
      <nav className="nav-pbp" data-kecil={kecil ? "ya" : "tidak"} aria-label="Navigasi bawah" style={{ "--i": Math.max(idx, 0), "--n": 4 } as React.CSSProperties}>
        {idx >= 0 && <span className="nav-lampu" aria-hidden><i className="nav-bar" /><i className="nav-sorot" /></span>}
        {utama.map(({ href, label, Ikon, aktif }) => (
          <Link key={href} href={href} className="nav-item" aria-label={label} title={label} aria-current={aktif ? "page" : undefined}>
            <Ikon strokeWidth={1.7} aria-hidden />
          </Link>
        ))}
        <a href={linkWA(wa, pesan)} className="nav-item" aria-label="Chat WA" title="Chat WA">
          <MessageCircle strokeWidth={1.7} aria-hidden />
        </a>
        <button ref={tombol} type="button" className="nav-item" data-aktif={diLain || buka ? "ya" : undefined} aria-label="Menu lainnya" title="Menu lainnya" aria-expanded={buka} aria-controls="nav-lain" onClick={() => setBukaDi(buka ? null : path)}>
          <EllipsisVertical strokeWidth={1.7} aria-hidden />
        </button>
      </nav>
    </>
  );
}
