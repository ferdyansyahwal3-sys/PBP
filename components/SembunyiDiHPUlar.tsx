"use client";
import { usePathname } from "next/navigation";

/** Di halaman ular dan kalkulator gen versi HP, footer disembunyikan (permintaan Ferdy); juga di Lacak/Order/Booking/Tagihan (permintaan Ferdy, kelompok A). Di desktop tetap tampil. */
export function SembunyiDiHPUlar({ children }: { children: React.ReactNode }) {
  const p = usePathname();
  return <div className={/^\/(ular|kalkulator-gen|pesanan|order|booking|tagihan)(\/|$)/.test(p) ? "max-lg:hidden" : undefined}>{children}</div>;
}
