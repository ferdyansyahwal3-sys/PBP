"use client";
import { linkWA } from "@/lib/format";
import type { UlarPublik } from "@/lib/types";
import { pesanWA } from "../TombolAksi";
import { useWA } from "../WaContext";

/**
 * Tombol Order + Booking di kartu unggulan HP K4 (DESIGN §3.6). Sementara membuka WA dengan pesan otomatis,
 * sama seperti `TombolAksi`. Saat kelompok A mengganti tombol transaksi ke /order/[slug] dan /booking/[slug],
 * ganti `href` di SATU berkas ini.
 */
export function AksiHeroHP({ ular }: { ular: UlarPublik }) {
  const wa = useWA();
  const k = ular.status.kode;
  const buka = (j: "order" | "booking" | "po") => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.href = linkWA(wa, pesanWA(j, ular, window.location.origin));
  };
  const href = (j: "order" | "booking" | "po") => linkWA(wa, pesanWA(j, ular, ""));
  const dasar = "tombol-tekan flex items-center justify-center rounded-pil px-4 py-3 text-sm font-medium";
  const mati = `${dasar} cursor-not-allowed border border-sand bg-putih-hangat text-mocha-700 opacity-50`;

  if (k === "po") {
    return <a href={href("po")} onClick={buka("po")} className={`${dasar} text-krem`} style={{ background: "var(--g-tombol)" }}>Pesan PO</a>;
  }
  if (k === "ready") {
    return (
      <div className="flex gap-2">
        <a href={href("order")} onClick={buka("order")} className={`${dasar} flex-[1.4] text-krem`} style={{ background: "var(--g-tombol)" }}>Order</a>
        <a href={href("booking")} onClick={buka("booking")} className={`${dasar} flex-1 border border-sand bg-putih-hangat`}>Booking</a>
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
