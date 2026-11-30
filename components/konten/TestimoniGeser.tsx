"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type KartuTestimoni = { id: string; nama: string; kota: string | null; isi: string; foto_url: string | null };

/** Kecepatan geser otomatis, piksel per detik (pelan dan mulus, tanpa patah-patah). */
const KECEPATAN = 45;

/**
 * Kartu testimoni geser [turunan]. Bergerak ke samping terus-menerus dengan halus (seperti pita berjalan, tanpa putus,
 * kartu diulang supaya tidak ada ujung) dan berhenti SELAMANYA begitu pengunjung menyentuh/klik/scroll/fokus.
 * Setelah berhenti: scroll-snap + tombol panah di desktop. Tidak jalan kalau prefers-reduced-motion atau semua kartu muat.
 */
export function TestimoniGeser({ items }: { items: KartuTestimoni[] }) {
  const baris = useRef<HTMLUListElement>(null);
  const [jalan, setJalan] = useState(false);

  // Mulai otomatis hanya kalau kartu meluber dan pengunjung tidak meminta gerakan dikurangi.
  useEffect(() => {
    const el = baris.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.scrollWidth > el.clientWidth + 4) setJalan(true);  }, [items.length]);

  useEffect(() => {
    const el = baris.current;
    if (!jalan || !el) return;
    let tampil = true;
    let pos = el.scrollLeft;
    let terakhir = performance.now();
    let rid = 0;
    const io = new IntersectionObserver(([e]) => { tampil = e.isIntersecting; });
    io.observe(el);

    const stop = () => setJalan(false);
    const acara = ["pointerdown", "touchstart", "wheel", "keydown", "focusin"] as const;
    acara.forEach((a) => el.addEventListener(a, stop, { passive: true, once: true }));

    const langkah = (t: number) => {
      const dt = Math.min(t - terakhir, 64); // batasi supaya tidak melompat setelah tab tidur
      terakhir = t;
      const klon = el.children[items.length] as HTMLElement | undefined;
      const panjangSet = klon ? klon.offsetLeft - (el.children[0] as HTMLElement).offsetLeft : 0;
      if (tampil && !document.hidden && panjangSet > 0) {
        pos += (KECEPATAN * dt) / 1000;
        if (pos >= panjangSet) pos -= panjangSet; // sambung mulus ke awal
        el.scrollLeft = pos;
      }
      rid = requestAnimationFrame(langkah);
    };
    rid = requestAnimationFrame(langkah);
    return () => {
      cancelAnimationFrame(rid);
      io.disconnect();
      acara.forEach((a) => el.removeEventListener(a, stop));
    };
  }, [jalan, items.length]);

  const geser = (arah: 1 | -1) => {
    const el = baris.current;
    if (!el) return;
    const kurang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: arah * Math.max(el.clientWidth * 0.8, 300), behavior: kurang ? "auto" : "smooth" });
  };
  const tekan = (arah: 1 | -1) => { setJalan(false); geser(arah); };
  const tombol = "tombol-tekan hidden h-11 w-11 items-center justify-center rounded-pil border border-sand bg-putih-hangat lg:flex";
  const daftar = jalan ? [...items, ...items] : items; // salinan hanya saat berjalan, disembunyikan dari pembaca layar

  return (
    <div>
      <ul
        ref={baris}
        aria-label="Testimoni pembeli"
        className={`noscroll -mx-5 flex gap-3.5 overflow-x-auto px-5 pb-1 lg:mx-0 lg:gap-5 lg:px-0 ${jalan ? "" : "snap-x snap-mandatory"}`}
        style={{ scrollbarWidth: "none" }}
      >
        {daftar.map((t, i) => (
          <li
            key={`${t.id}-${i}`}
            aria-hidden={i >= items.length ? true : undefined}
            className="flex w-[84%] shrink-0 snap-start flex-col justify-between gap-6 rounded-kartu-hp border border-sand bg-putih-hangat p-5 sm:w-[340px] lg:w-[380px] lg:rounded-kartu lg:p-7"
          >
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
          <button type="button" aria-label="Testimoni sebelumnya" onClick={() => tekan(-1)} className={tombol}><ChevronLeft size={20} strokeWidth={1.6} aria-hidden /></button>
          <button type="button" aria-label="Testimoni berikutnya" onClick={() => tekan(1)} className={tombol}><ChevronRight size={20} strokeWidth={1.6} aria-hidden /></button>
        </div>
      )}
    </div>
  );
}
