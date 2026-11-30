"use client";
import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { linkWA } from "@/lib/format";
import type { UlarPublik } from "@/lib/types";
import { useWA } from "./WaContext";

type Jenis = "order" | "booking" | "po" | "diskusi";

/** Pesan WA otomatis berisi nama + link ular (PRD §4). */
export function pesanWA(jenis: Jenis, u: Pick<UlarPublik, "nama" | "slug">, origin: string): string {
  const link = `${origin}/ular/${u.slug}`;
  const aksi = { order: "mau order", booking: "mau booking", po: "mau pesan PO", diskusi: "tertarik dengan" }[jenis];
  return `Halo Presiden Ball Phyton, saya ${aksi} ${u.nama} (${link})${jenis === "diskusi" ? ". Masih tersedia?" : "."}`;
}

/**
 * Tiga tombol: Order (utama), Booking, Diskusi WA. PO: "Pesan PO" menggantikan Order/Booking.
 * Order/Booking/PO membuka halaman transaksi (/order, /booking, /order?tipe=po). Diskusi tetap WA dengan pesan otomatis.
 * Ular yang tidak Ready/PO: Order & Booking nonaktif, hanya WA (PRD §5.1).
 */
export function TombolAksi({ ular, kelas = "", baris = false }: { ular: UlarPublik; kelas?: string; baris?: boolean }) {
  const wa = useWA();
  const k = ular.status.kode;
  const bisaTransaksi = k === "ready" || k === "po";
  const buka = (j: Jenis) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.href = linkWA(wa, pesanWA(j, ular, window.location.origin));
  };
  const href = (j: Jenis) => linkWA(wa, pesanWA(j, ular, "")); // diganti saat klik (origin browser)
  const dasar = `tombol-tekan flex items-center justify-center gap-2 rounded-pil text-[15px] font-medium ${baris ? "px-4 py-3 text-sm" : "px-6 py-[15px]"}`;
  const mati = `${dasar} cursor-not-allowed border border-sand bg-putih-hangat text-mocha-700 opacity-50`;
  return (
    <div className={`flex ${baris ? "flex-row gap-2 [&>*:first-child]:flex-[1.4] [&>*]:flex-1" : "flex-col gap-2.5"} ${kelas}`}>
      {k === "po" ? (
        <Link href={`/order/${ular.slug}?tipe=po`} className={`${dasar} text-krem`} style={{ background: "var(--g-tombol)" }}>Pesan PO</Link>
      ) : bisaTransaksi ? (
        <>
          <Link href={`/order/${ular.slug}`} className={`${dasar} text-krem`} style={{ background: "var(--g-tombol)" }}>Order</Link>
          <Link href={`/booking/${ular.slug}`} className={`${dasar} border border-mocha-900`}>Booking</Link>
        </>
      ) : (
        <>
          <span aria-disabled="true" className={mati}>Order</span>
          <span aria-disabled="true" className={mati}>Booking</span>
        </>
      )}
      <a href={href("diskusi")} onClick={buka("diskusi")} className={`${dasar} border border-sand bg-putih-hangat`}>
        <MessageCircle size={18} strokeWidth={1.6} aria-hidden /> {baris ? "WA" : "Diskusi via WA"}
      </a>
    </div>
  );
}
