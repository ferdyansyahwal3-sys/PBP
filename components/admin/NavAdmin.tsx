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
  const Badge = ({ n }: { n?: number }) => (n ? <span className="ml-auto rounded-pil border border-mocha-900 bg-krem px-2 text-[11px] font-semibold leading-5 text-mocha-900">{n}</span> : null);
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-[248px] flex-col border-r border-sand bg-putih-hangat p-5 lg:flex">
        <Logo tinggi={30} className="mb-8 px-2" />
        <nav aria-label="Menu admin" className="flex flex-col gap-1">
          {MENU_ADMIN.map(({ href, label, ikon: Ikon }) => (
            <Link key={href} href={href} aria-current={aktif(href) ? "page" : undefined} className={`${item} ${aktif(href) ? "text-krem" : "text-mocha-900"}`} style={aktif(href) ? { background: "var(--g-tombol)" } : undefined}>
              <Ikon size={20} strokeWidth={1.6} aria-hidden /> {label} <Badge n={badge[href]} />
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-1">
          <Link href="/" target="_blank" className={`${item} text-mocha-700`}><ExternalLink size={20} strokeWidth={1.6} aria-hidden /> Lihat toko</Link>
          <form action={keluar}><button className={`${item} w-full text-mocha-700`}><LogOut size={20} strokeWidth={1.6} aria-hidden /> Keluar</button></form>
        </div>
      </aside>

      <nav aria-label="Menu admin" className="kaca-gelap fixed bottom-4 left-1/2 z-10 flex h-[68px] w-[min(358px,calc(100%-32px))] -translate-x-1/2 items-center gap-1 rounded-pil p-2 shadow-nav lg:hidden">
        {MENU_ADMIN.filter((m) => m.utamaHP).map(({ href, label, ikon: Ikon }) => (
          <Link key={href} href={href} aria-label={label} aria-current={aktif(href) ? "page" : undefined} className={`relative flex h-[52px] items-center justify-center gap-2 rounded-pil ${aktif(href) ? "flex-[1.6] bg-krem text-mocha-900" : "flex-1 text-sand"}`}>
            <Ikon size={22} strokeWidth={1.6} aria-hidden /> {aktif(href) && <span className="text-sm font-medium">{label}</span>}
            {badge[href] ? <span className="absolute right-2 top-1.5 min-w-[18px] rounded-pil border border-mocha-900 bg-krem px-1 text-center text-[10px] font-semibold leading-4 text-mocha-900">{badge[href]}</span> : null}
          </Link>
        ))}
        <button type="button" aria-label="Lainnya" aria-expanded={lainnya} aria-haspopup="dialog" onClick={() => setLainnya(true)} className={`flex h-[52px] items-center justify-center gap-2 rounded-pil ${lainnyaAktif ? "flex-[1.6] bg-krem text-mocha-900" : "flex-1 text-sand"}`}>
          <Ellipsis size={22} strokeWidth={1.6} aria-hidden /> {lainnyaAktif && <span className="text-sm font-medium">Lainnya</span>}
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
