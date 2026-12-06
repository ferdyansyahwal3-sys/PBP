"use client";
import { Ellipsis, ExternalLink, LogOut, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MENU_ADMIN } from "@/lib/admin-menu";
import { Logo } from "../Logo";

/** Sidebar desktop + bar bawah HP. Menu tanpa `utamaHP`, Lihat toko, dan Keluar masuk lembar "Lainnya". */
export function NavAdmin({ keluar, badge = {} }: { keluar: () => Promise<void>; badge?: Record<string, number> }) {
  const path = usePathname();
  const [lainnya, setLainnya] = useState(false);
  useEffect(() => {
    if (!lainnya) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setLainnya(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [lainnya]);
  // Dashboard (/admin) hanya aktif di halamannya sendiri, bukan di semua anak /admin.
  const aktif = (h: string) => (h === "/admin" ? path === h : path === h || path.startsWith(h + "/"));
  const item = "flex h-11 items-center gap-3 rounded-pil px-4 text-[15px]";
  const sisa = MENU_ADMIN.filter((m) => !m.utamaHP);
  const lainnyaAktif = sisa.some((m) => aktif(m.href));
  const utama = MENU_ADMIN.filter((m) => m.utamaHP);
  const idx = lainnyaAktif ? utama.length : Math.max(utama.findIndex((m) => aktif(m.href)), 0);
  // Bar mengecil saat digulir ke bawah, sama dengan navigasi halaman publik.
  const [kecil, setKecil] = useState(false);
  useEffect(() => {
    let terakhir = window.scrollY;
    const f = () => { const y = window.scrollY, d = y - terakhir; if (Math.abs(d) < 8) return; setKecil(d > 0 && y > 48); terakhir = y; };
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  const Badge = ({ n }: { n?: number }) => (n ? <span className="ml-auto rounded-pil bg-emas px-2 text-[11px] font-semibold leading-5 text-mocha-900">{n}</span> : null);
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-[248px] flex-col border-r border-[rgba(251,243,228,.1)] p-5 text-krem lg:flex" style={{ background: "linear-gradient(180deg,#3A2410 0%,#4A2E14 55%,#5A3A1B 100%)" }}>
        <Logo tinggi={30} className="mb-8 px-2 [&_img]:brightness-0 [&_img]:invert" />
        <p className="mb-2 px-4 text-[11px] font-medium uppercase tracking-[1.2px] text-[rgba(251,243,228,.5)]">Menu</p>
        <nav aria-label="Menu admin" className="flex flex-col gap-1">
          {MENU_ADMIN.map(({ href, label, ikon: Ikon }) => (
            <Link key={href} href={href} aria-current={aktif(href) ? "page" : undefined} className={`${item} transition-colors ${aktif(href) ? "font-medium text-krem" : "text-[rgba(251,243,228,.72)] hover:bg-[rgba(251,243,228,.07)]"}`} style={aktif(href) ? { background: "linear-gradient(135deg,rgba(251,243,228,.18),rgba(251,243,228,.08))", boxShadow: "inset 0 0 0 1px rgba(242,207,152,.3)" } : undefined}>
              <Ikon size={20} strokeWidth={1.6} aria-hidden /> {label} <Badge n={badge[href]} />
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-1">
          <Link href="/" target="_blank" className={`${item} text-[rgba(251,243,228,.72)] hover:bg-[rgba(251,243,228,.07)]`}><ExternalLink size={20} strokeWidth={1.6} aria-hidden /> Lihat toko</Link>
          <form action={keluar}><button className={`${item} w-full text-[rgba(251,243,228,.72)] hover:bg-[rgba(251,243,228,.07)]`}><LogOut size={20} strokeWidth={1.6} aria-hidden /> Keluar</button></form>
        </div>
      </aside>

      <nav className="nav-pbp" data-kecil={kecil ? "ya" : "tidak"} aria-label="Menu admin" style={{ "--i": idx, "--n": utama.length + 1 } as React.CSSProperties}>
        <span className="nav-lampu" aria-hidden><i className="nav-bar" /><i className="nav-sorot" /></span>
        {utama.map(({ href, label, ikon: Ikon }) => (
          <Link key={href} href={href} className="nav-item" aria-label={label} title={label} aria-current={aktif(href) ? "page" : undefined}>
            <Ikon strokeWidth={1.7} aria-hidden />
            {badge[href] ? <span className="absolute right-[22%] top-1.5 min-w-[16px] rounded-pil border border-mocha-900 bg-krem px-1 text-center text-[10px] font-semibold leading-[14px] text-mocha-900">{badge[href]}</span> : null}
          </Link>
        ))}
        <button type="button" className="nav-item" aria-label="Lainnya" title="Lainnya" aria-expanded={lainnya} aria-haspopup="dialog" aria-current={lainnyaAktif ? "page" : undefined} onClick={() => setLainnya(true)}>
          <Ellipsis strokeWidth={1.7} aria-hidden />
        </button>
      </nav>

      {lainnya && (
        <div className="anim-latar fixed inset-0 z-30 flex items-end justify-center bg-[rgba(85,55,20,.32)] p-4 lg:hidden" onMouseDown={(e) => e.target === e.currentTarget && setLainnya(false)}>
          <div role="dialog" aria-modal="true" aria-label="Menu lainnya" className="anim-skala mb-0 w-full max-w-[440px] rounded-[28px] bg-putih-hangat p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Lainnya</h2>
              <button type="button" onClick={() => setLainnya(false)} aria-label="Tutup" className="flex h-11 w-11 items-center justify-center rounded-full border border-sand"><X size={16} aria-hidden /></button>
            </div>
            <ul className="flex flex-col gap-1">
              {sisa.map(({ href, label, ikon: Ikon }) => (
                <li key={href}><Link href={href} onClick={() => setLainnya(false)} aria-current={aktif(href) ? "page" : undefined} className={`${item} ${aktif(href) ? "text-krem" : "text-mocha-900"}`} style={aktif(href) ? { background: "var(--g-tombol)" } : undefined}><Ikon size={20} strokeWidth={1.6} aria-hidden /> {label}</Link></li>
              ))}
              <li><Link href="/" target="_blank" onClick={() => setLainnya(false)} className={`${item} text-mocha-900`}><ExternalLink size={20} strokeWidth={1.6} aria-hidden /> Lihat toko</Link></li>
              <li><form action={keluar}><button className={`${item} w-full text-mocha-900`}><LogOut size={20} strokeWidth={1.6} aria-hidden /> Keluar</button></form></li>
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
