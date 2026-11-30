"use client";
import { ExternalLink, LogOut, Worm } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "../Logo";

/** Sidebar desktop + bar bawah HP. Menu lain (Transaksi, Keuangan, dst.) dibuka di fase berikutnya. */
export function NavAdmin({ keluar }: { keluar: () => Promise<void> }) {
  const path = usePathname();
  const aktif = path.startsWith("/admin/ular");
  const item = "flex h-11 items-center gap-3 rounded-pil px-4 text-[15px]";
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-[248px] flex-col border-r border-sand bg-putih-hangat p-5 lg:flex">
        <Logo tinggi={30} className="mb-8 px-2" />
        <nav aria-label="Menu admin" className="flex flex-col gap-1">
          <Link href="/admin/ular" aria-current={aktif ? "page" : undefined} className={`${item} ${aktif ? "text-krem" : "text-mocha-900"}`} style={aktif ? { background: "var(--g-tombol)" } : undefined}>
            <Worm size={20} strokeWidth={1.6} aria-hidden /> Ular
          </Link>
        </nav>
        <div className="mt-auto flex flex-col gap-1">
          <Link href="/" target="_blank" className={`${item} text-mocha-700`}><ExternalLink size={20} strokeWidth={1.6} aria-hidden /> Lihat toko</Link>
          <form action={keluar}><button className={`${item} w-full text-mocha-700`}><LogOut size={20} strokeWidth={1.6} aria-hidden /> Keluar</button></form>
        </div>
      </aside>
      <nav aria-label="Menu admin" className="kaca-gelap fixed bottom-4 left-1/2 z-10 flex h-[68px] w-[min(358px,calc(100%-32px))] -translate-x-1/2 items-center gap-1 rounded-pil p-2 shadow-nav lg:hidden">
        <Link href="/admin/ular" aria-label="Ular" aria-current={aktif ? "page" : undefined} className={`flex h-[52px] flex-[1.4] items-center justify-center gap-2 rounded-pil ${aktif ? "bg-krem text-mocha-900" : "text-sand"}`}>
          <Worm size={22} strokeWidth={1.6} aria-hidden /> <span className="text-sm font-medium">Ular</span>
        </Link>
        <Link href="/" target="_blank" aria-label="Lihat toko" className="flex h-[52px] flex-1 items-center justify-center rounded-pil text-sand"><ExternalLink size={22} strokeWidth={1.6} aria-hidden /></Link>
        <form action={keluar} className="flex-1"><button aria-label="Keluar" className="flex h-[52px] w-full items-center justify-center rounded-pil text-sand"><LogOut size={22} strokeWidth={1.6} aria-hidden /></button></form>
      </nav>
    </>
  );
}
