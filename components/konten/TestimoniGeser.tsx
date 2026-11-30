"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";

export type KartuTestimoni = { id: string; nama: string; kota: string | null; isi: string; foto_url: string | null };

/**
 * Kartu testimoni geser [turunan]: scroll-snap + tombol panah di desktop.
 * Geser otomatis ke samping tiap beberapa detik (permintaan Ferdy); berhenti SELAMANYA begitu pengunjung
 * menyentuh/klik/scroll/fokus. Tidak jalan kalau prefers-reduced-motion, kalau semua kartu muat, atau saat di luar layar.
 */
const JEDA_MS = 4000;
export function TestimoniGeser({ items }: { items: KartuTestimoni[] }) {
  const baris = useRef<HTMLUListElement>(null);
  const berhenti = useRef(false);

  useEffect(() => {
    const el = baris.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tampil = true;
    const io = new IntersectionObserver(([e]) => { tampil = e.isIntersecting; });
    io.observe(el);
    const stop = () => { berhenti.current = true; };
    const acara = ["pointerdown", "touchstart", "wheel", "keydown", "focusin"] as const;
    acara.forEach((a) => el.addEventListener(a, stop, { passive: true }));
    const id = window.setInterval(() => {
      if (berhenti.current || !tampil || document.hidden || el.scrollWidth <= el.clientWidth + 4) return;
      const kartu = el.firstElementChild as HTMLElement | null;
      const langkah = kartu ? kartu.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || "0") : el.clientWidth * 0.8;
      const habis = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      el.scrollTo({ left: habis ? 0 : el.scrollLeft + langkah, behavior: "smooth" });
    }, JEDA_MS);
    return () => { window.clearInterval(id); io.disconnect(); acara.forEach((a) => el.removeEventListener(a, stop)); };
  }, []);

  const geser = (arah: 1 | -1) => {
    const el = baris.current;
    if (!el) return;
    const kurang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: arah * Math.max(el.clientWidth * 0.8, 300), behavior: kurang ? "auto" : "smooth" });
  };
  const tombol = "tombol-tekan hidden h-11 w-11 items-center justify-center rounded-pil border border-sand bg-putih-hangat lg:flex";
  return (
    <div>
      <ul ref={baris} aria-label="Testimoni pembeli" className="noscroll -mx-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-1 lg:mx-0 lg:gap-5 lg:px-0" style={{ scrollbarWidth: "none" }}>
        {items.map((t) => (
          <li key={t.id} className="flex w-[84%] shrink-0 snap-start flex-col justify-between gap-6 rounded-kartu-hp border border-sand bg-putih-hangat p-5 sm:w-[340px] lg:w-[380px] lg:rounded-kartu lg:p-7">
            <blockquote className="text-base leading-[1.7]">{t.isi}</blockquote>
            <figcaption className="flex items-center gap-3">
              {t.foto_url && (
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-linen">
                  <Image src={t.foto_url} alt="" fill sizes="44px" className="object-cover" />
                </span>
              )}
              <span>
                <span className="block text-base font-medium">{t.nama}</span>
                {t.kota && <span className="block text-sm text-mocha-700">{t.kota}</span>}
              </span>
            </figcaption>
          </li>
        ))}
      </ul>
      {items.length > 3 && (
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" aria-label="Testimoni sebelumnya" onClick={() => { berhenti.current = true; geser(-1); }} className={tombol}><ChevronLeft size={20} strokeWidth={1.6} aria-hidden /></button>
          <button type="button" aria-label="Testimoni berikutnya" onClick={() => { berhenti.current = true; geser(1); }} className={tombol}><ChevronRight size={20} strokeWidth={1.6} aria-hidden /></button>
        </div>
      )}
    </div>
  );
}
