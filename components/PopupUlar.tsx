"use client";
import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { formatBerat, formatRupiah } from "@/lib/format";
import type { UlarPublik } from "@/lib/types";
import { GaleriUlar } from "./GaleriUlar";
import { PilStatus } from "./PilStatus";
import { TombolAksi } from "./TombolAksi";

/** Tautan ke detail yang, saat diklik biasa, membuka popup card (bisa digulir). Ctrl/Cmd-klik & tanpa JS tetap ke halaman detail. */
export function BukaUlar({ ular, className, style, children, ...aria }: { ular: UlarPublik; className?: string; style?: React.CSSProperties; children: React.ReactNode } & React.AriaAttributes) {
  const [buka, setBuka] = useState(false);
  const pemicu = useRef<HTMLAnchorElement>(null);
  return (
    <>
      <Link
        ref={pemicu}
        href={`/ular/${ular.slug}`}
        className={className}
        style={style}
        {...aria}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          setBuka(true);
        }}
      >
        {children}
      </Link>
      {buka && <Popup ular={ular} tutup={() => { setBuka(false); pemicu.current?.focus(); }} />}
    </>
  );
}

function Popup({ ular: u, tutup }: { ular: UlarPublik; tutup: () => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    btn.current?.focus();
    const awal = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && tutup();
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = awal; };
  }, [tutup]);

  const badge = [u.asal, u.garansi, u.status_makan].filter(Boolean) as string[];
  const spesifikasi: [string, string | null][] = [
    ["Jenis kelamin", u.jenis_kelamin],
    ["Usia", u.usia],
    ["Berat", formatBerat(u.berat_gram)],
    ["Asal", u.asal === "CB" ? "Captive bred" : u.asal === "WC" ? "Wild caught" : null],
  ];
  return createPortal(
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={u.nama}>
      <button type="button" aria-label="Tutup" tabIndex={-1} className="anim-latar absolute inset-0 bg-[rgba(85,55,20,.4)]" onClick={tutup} />
      <div className="anim-skala relative flex max-h-[92vh] w-full max-w-[460px] flex-col overflow-hidden rounded-[28px] bg-krem shadow-kaca">
        <button ref={btn} type="button" onClick={tutup} aria-label="Tutup" className="kaca-terang absolute right-3 top-3 z-[2] flex h-11 w-11 items-center justify-center rounded-full text-mocha-900"><X size={20} aria-hidden /></button>
        <div className="overflow-y-auto overscroll-contain p-3 pb-5">
          <GaleriUlar media={u.media} alt={`${u.nama}, ${u.morph}`} />
          <div className="px-2 pt-5">
            <PilStatus status={u.status} solid />
            <h2 className="mt-3 font-display text-[34px] font-semibold leading-none">{u.nama}</h2>
            <p className="mt-1.5 text-[15px] text-mocha-700">{u.morph}{u.het_info ? ` · ${u.het_info}` : ""}</p>
            <p className="mt-3 text-2xl font-semibold">{formatRupiah(u.harga)}</p>
            {badge.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {badge.map((b) => <li key={b} className="rounded-pil border border-sand bg-putih-hangat px-3 py-1 text-[13px]">{b}</li>)}
              </ul>
            )}
            {u.status.kode === "po" && u.po_estimasi && <p className="mt-3 text-[15px] text-mocha-700">Estimasi tersedia: {u.po_estimasi}.</p>}
            <dl className="mt-4 text-[15px]">
              {spesifikasi.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-sand py-2.5">
                  <dt className="text-mocha-700">{k}</dt><dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            {u.deskripsi && <p className="mt-4 whitespace-pre-line text-[15px] leading-[1.65]">{u.deskripsi}</p>}
            <TombolAksi ular={u} kelas="mt-6" />
            <Link href={`/ular/${u.slug}`} className="tautan mt-4 flex items-center justify-center gap-2 py-2 text-[15px] text-mocha-700">
              Lihat halaman lengkap <ArrowRight size={16} strokeWidth={1.8} aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
