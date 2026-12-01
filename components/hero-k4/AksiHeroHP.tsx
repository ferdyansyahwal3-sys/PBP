"use client";
import Link from "next/link";
import type { UlarPublik } from "@/lib/types";

/**
 * Tombol Order + Booking di kartu unggulan HP K4 (DESIGN §3.6). Mengarah ke /order/[slug], /booking/[slug]
 * dan PO (/order/[slug]?tipe=po), sama seperti `TombolAksi`.
 */
export function AksiHeroHP({ ular }: { ular: UlarPublik }) {
  const k = ular.status.kode;
  const dasar = "tombol-tekan flex items-center justify-center rounded-pil px-4 py-3 text-sm font-medium";
  const mati = `${dasar} cursor-not-allowed border border-sand bg-putih-hangat text-mocha-700 opacity-50`;

  if (k === "po") {
    return <Link href={`/order/${ular.slug}?tipe=po`} className={`${dasar} text-krem`} style={{ background: "var(--g-tombol)" }}>Pesan PO</Link>;
  }
  if (k === "ready") {
    return (
      <div className="flex gap-2">
        <Link href={`/order/${ular.slug}`} className={`${dasar} flex-[1.4] text-krem`} style={{ background: "var(--g-tombol)" }}>Order</Link>
        <Link href={`/booking/${ular.slug}`} className={`${dasar} flex-1 border border-sand bg-putih-hangat`}>Booking</Link>
      </div>
    );
  }
  return (
    <div className="flex gap-2">
      <span aria-disabled="true" className={`${mati} flex-[1.4]`}>Order</span>
      <span aria-disabled="true" className={`${mati} flex-1`}>Booking</span>
    </div>
  );
}
