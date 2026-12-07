"use client";
import { useEffect, useRef } from "react";

const JEDA = 1500;

/** HP: tab yang dipilih selalu di tengah. Digeser tanpa memilih apa pun, setelah jeda kembali ke tengah. Desktop tidak berubah. */
export function TabGeser({ aktif, className, children }: { aktif: string; className: string; children: React.ReactNode }) {
  const nav = useRef<HTMLElement>(null);
  const pertama = useRef(true);

  useEffect(() => {
    const n = nav.current!;
    const hp = window.matchMedia("(max-width: 1023px)");
    let tunggu: number | undefined, disentuh = false;
    const tengah = (halus: boolean) => {
      const a = n.querySelector<HTMLElement>('[aria-current="page"]');
      if (!a || !hp.matches) return;
      const kotak = n.getBoundingClientRect(), t = a.getBoundingClientRect();
      const diam = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      n.scrollTo({ left: n.scrollLeft + t.left - kotak.left - (kotak.width - t.width) / 2, behavior: halus && !diam ? "smooth" : "auto" });
    };
    const jadwal = () => {
      window.clearTimeout(tunggu);
      if (!disentuh) tunggu = window.setTimeout(() => tengah(true), JEDA);
    };
    const sentuh = () => { disentuh = true; window.clearTimeout(tunggu); };
    const lepas = () => { disentuh = false; jadwal(); };
    tengah(!pertama.current);
    pertama.current = false;
    // huruf yang baru termuat mengubah lebar tab
    document.fonts?.ready.then(() => tengah(false));
    n.addEventListener("scroll", jadwal, { passive: true });
    n.addEventListener("touchstart", sentuh, { passive: true });
    n.addEventListener("touchend", lepas);
    n.addEventListener("touchcancel", lepas);
    return () => {
      window.clearTimeout(tunggu);
      n.removeEventListener("scroll", jadwal);
      n.removeEventListener("touchstart", sentuh);
      n.removeEventListener("touchend", lepas);
      n.removeEventListener("touchcancel", lepas);
    };
  }, [aktif]);

  // ruang kosong di dua ujung supaya tab pertama dan terakhir juga bisa ke tengah
  const ruang = <span aria-hidden className="w-1/2 shrink-0 lg:hidden" />;
  return <nav ref={nav} aria-label="Sub-halaman transaksi" className={className}>{ruang}{children}{ruang}</nav>;
}
