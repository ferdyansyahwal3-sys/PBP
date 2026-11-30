"use client";
import { usePathname } from "next/navigation";

/** Di halaman ular dan kalkulator gen versi HP, footer disembunyikan (permintaan Ferdy); di desktop tetap tampil. */
export function SembunyiDiHPUlar({ children }: { children: React.ReactNode }) {
  const p = usePathname();
  return <div className={p.startsWith("/ular/") || p.startsWith("/kalkulator-gen") ? "max-lg:hidden" : undefined}>{children}</div>;
}
