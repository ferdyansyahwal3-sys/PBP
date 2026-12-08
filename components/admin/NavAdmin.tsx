"use client";
import { ChevronDown, Ellipsis, ExternalLink, LogOut, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MENU_ADMIN } from "@/lib/admin-menu";
import { Logo } from "../Logo";

/** Sidebar desktop + bar bawah HP. Menu tanpa `utamaHP`, Lihat toko, dan Keluar masuk lembar "Lainnya". */
export function NavAdmin({ keluar, badge = {} }: { keluar: () => Promise<void>; badge?: Record<string, number> }) {
  const path = usePathname();
  const params = useSearchParams();
  const tab = params.get("tab");
  // Keuangan: pindah tab lewat sidebar tidak mereset periode yang sedang dipilih.
  const periode = path === "/admin/keuangan" ? ["periode", "dari", "sampai"].flatMap((k) => (params.get(k) ? [`&${k}=${encodeURIComponent(params.get(k)!)}`] : [])).join("") : "";
  const subAktif = (s: { href: string; bawaan?: boolean }) => {
    const [p, q] = s.href.split("?");
    if (path !== p) return false;
    return q && tab ? q === `tab=${tab}` : q ? !!s.bawaan : true;
  };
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
      <aside className="d-sidebar fixed inset-y-0 left-0 hidden w-[248px] flex-col overflow-y-auto p-5 lg:flex">
        <Logo tinggi={30} className="d-logo mb-8 px-2" />
        <p className="mb-2 px-4 text-[11px] font-medium uppercase tracking-[1.2px] " style={{ color: "var(--d-redup)" }}>Menu</p>
        <nav aria-label="Menu admin" className="flex flex-col gap-1">
          {MENU_ADMIN.map(({ href, label, ikon: Ikon, sub }) => (
            <div key={href}>
              <Link href={href} aria-current={aktif(href) ? "page" : undefined} aria-expanded={sub ? aktif(href) : undefined} className={`${item} transition-colors ${aktif(href) ? "font-medium" : "opacity-80 hover:bg-[var(--d-hover)] hover:opacity-100"}`} style={aktif(href) ? { background: "linear-gradient(135deg,rgba(240,154,77,.22),rgba(240,154,77,.08))", boxShadow: "inset 0 0 0 1px rgba(240,154,77,.4)" } : undefined}>
                <Ikon size={20} strokeWidth={1.6} aria-hidden /> {label} <Badge n={badge[href]} />
                {sub && <ChevronDown size={16} strokeWidth={1.6} aria-hidden className={`${badge[href] ? "" : "ml-auto"} transition-transform ${aktif(href) ? "rotate-180" : ""}`} />}
              </Link>
              {sub && aktif(href) && (
                <ul className="ml-[26px] mt-1 flex flex-col gap-0.5 border-l pl-3" style={{ borderColor: "var(--d-garis)" }}>
                  {sub.map((s) => (
                    <li key={s.href}>
                      <Link href={s.href.startsWith("/admin/keuangan?") ? s.href + periode : s.href} aria-current={subAktif(s) ? "true" : undefined} className={`flex h-9 items-center rounded-pil px-3 text-[14px] ${subAktif(s) ? "bg-[var(--d-hover)] font-medium" : "opacity-70 hover:bg-[var(--d-hover)] hover:opacity-100"}`}>{s.label}</Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-1">
          <Link href="/" target="_blank" className={`${item} opacity-80 hover:bg-[var(--d-hover)] hover:opacity-100`}><ExternalLink size={20} strokeWidth={1.6} aria-hidden /> Lihat toko</Link>
          <form action={keluar}><button className={`${item} w-full opacity-80 hover:bg-[var(--d-hover)] hover:opacity-100`}><LogOut size={20} strokeWidth={1.6} aria-hidden /> Keluar</button></form>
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
