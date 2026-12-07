"use client";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type KartuTestimoni = { id: string; nama: string; kota: string | null; url: string };

/** Kecepatan geser otomatis, piksel per detik (pelan dan mulus, tanpa patah-patah). */
const KECEPATAN = 45;

/**
 * Testimoni = screenshot chat WA (permintaan Ferdy), ketuk untuk layar penuh. Kartu geser [turunan]. Bergerak ke samping terus-menerus dengan halus (seperti pita berjalan, tanpa putus,
 * kartu diulang supaya tidak ada ujung) dan berhenti SELAMANYA begitu pengunjung menyentuh/klik/scroll/fokus.
 * Setelah berhenti: scroll-snap + tombol panah di desktop. Tidak jalan kalau prefers-reduced-motion atau semua kartu muat.
 */
export function TestimoniGeser({ items }: { items: KartuTestimoni[] }) {
  const baris = useRef<HTMLUListElement>(null);
  const [jalan, setJalan] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [aktif, setAktif] = useState<KartuTestimoni | null>(null);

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
          <li key={`${t.id}-${i}`} aria-hidden={i >= items.length ? true : undefined} className="w-[56%] shrink-0 snap-start sm:w-[240px]">
            <button
              type="button"
              tabIndex={i >= items.length ? -1 : undefined}
              onClick={() => { setJalan(false); setAktif(t); dialog.current?.showModal(); }}
              aria-label={`Perbesar chat dari ${t.nama}`}
              className="tombol-tekan relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-kartu-hp border border-sand bg-linen lg:rounded-kartu"
            >
              <Image src={t.url} alt={`Chat dari ${t.nama}`} fill sizes="240px" className="object-cover object-top" />
            </button>
            <p className="mt-2 text-sm text-mocha-700">{[t.nama, t.kota].filter(Boolean).join(" · ")}</p>
          </li>
        ))}
      </ul>
      {items.length > 3 && (
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" aria-label="Testimoni sebelumnya" onClick={() => tekan(-1)} className={tombol}><ChevronLeft size={20} strokeWidth={1.6} aria-hidden /></button>
          <button type="button" aria-label="Testimoni berikutnya" onClick={() => tekan(1)} className={tombol}><ChevronRight size={20} strokeWidth={1.6} aria-hidden /></button>
        </div>
      )}
      <dialog ref={dialog} onClose={() => setAktif(null)} onClick={() => dialog.current?.close()} className="m-auto h-[92dvh] w-[min(94vw,520px)] bg-transparent p-0 backdrop:bg-[rgba(30,20,10,.85)]">
        {aktif && (
          <span className="relative block h-full w-full">
            <Image src={aktif.url} alt={`Chat dari ${aktif.nama}`} fill sizes="520px" className="object-contain" />
            <button type="button" aria-label="Tutup" className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full bg-krem text-mocha-900"><X size={18} aria-hidden /></button>
          </span>
        )}
      </dialog>
    </div>
  );
}
