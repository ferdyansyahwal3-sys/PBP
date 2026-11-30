"use client";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Media } from "@/lib/types";
import { FotoKosong } from "./FotoKosong";

/** Galeri detail (DESIGN §3.11): geser, thumbnail, layar penuh. Video: poster dulu, diputar saat diketuk, senyap, tanpa preload. */
export function GaleriUlar({ media, alt }: { media: Media[]; alt: string }) {
  const [i, setI] = useState(0);
  const [penuh, setPenuh] = useState(false);
  const [putar, setPutar] = useState<number | null>(null);
  const baris = useRef<HTMLDivElement>(null);
  const tutup = useRef<HTMLButtonElement>(null);

  const ke = useCallback((n: number) => {
    const el = baris.current;
    if (!el) return;
    setI(n);
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const el = baris.current;
    if (!el) return;
    const f = () => setI(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", f, { passive: true });
    return () => el.removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    if (!penuh) return;
    tutup.current?.focus();
    document.body.style.overflow = "hidden";
    const kb = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPenuh(false);
      if (e.key === "ArrowRight") setI((x) => Math.min(x + 1, media.length - 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(x - 1, 0));
    };
    document.addEventListener("keydown", kb);
    return () => { document.removeEventListener("keydown", kb); document.body.style.overflow = ""; };
  }, [penuh, media.length]);

  if (media.length === 0)
    return <div className="aspect-[4/5] overflow-hidden rounded-kartu-hp lg:rounded-kartu"><FotoKosong /></div>;

  const gambarDari = (m: Media) => (m.tipe === "video" ? m.poster_url : m.url);
  const fotoSaja = media.filter((m) => m.tipe === "foto");

  return (
    <div>
      <div className="relative">
        <div ref={baris} className="noscroll flex snap-x snap-mandatory overflow-x-auto rounded-kartu-hp lg:rounded-kartu" style={{ scrollbarWidth: "none" }}>
          {media.map((m, n) => (
            <div key={m.id} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-linen">
              {m.tipe === "video" && putar === n ? (
                <video src={m.url} poster={m.poster_url ?? undefined} controls autoPlay muted playsInline preload="none" className="h-full w-full object-cover" />
              ) : (
                <button
                  type="button"
                  className="relative block h-full w-full"
                  aria-label={m.tipe === "video" ? "Putar video" : "Perbesar foto"}
                  onClick={() => (m.tipe === "video" ? setPutar(n) : setPenuh(true))}
                >
                  {gambarDari(m) ? (
                    <Image src={gambarDari(m)!} alt={n === 0 ? alt : `${alt}, foto ${n + 1}`} fill sizes="(min-width:1024px) 640px, 100vw" className="object-cover" priority={n === 0} />
                  ) : (
                    <FotoKosong />
                  )}
                  {m.tipe === "video" && (
                    <span className="kaca-terang absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-mocha-900">
                      <Play size={22} fill="currentColor" aria-hidden />
                    </span>
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
        {media.length > 1 && (
          <p className="absolute bottom-3 right-3 rounded-pil bg-[rgba(255,253,249,.86)] px-3 py-1 text-xs font-medium text-mocha-900" aria-live="polite">
            {i + 1} / {media.length}
          </p>
        )}
      </div>

      {media.length > 1 && (
        <div className="noscroll mt-2 flex gap-2 overflow-x-auto">
          {media.map((m, n) => (
            <button
              key={m.id}
              type="button"
              onClick={() => ke(n)}
              aria-label={`Lihat media ${n + 1}`}
              aria-current={n === i}
              className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-xl ${n === i ? "outline outline-2 outline-offset-0 outline-mocha-900" : ""}`}
            >
              {gambarDari(m) ? <Image src={gambarDari(m)!} alt="" fill sizes="64px" className="object-cover" /> : <FotoKosong teks={false} />}
              {m.tipe === "video" && <Play size={16} fill="currentColor" className="absolute inset-0 m-auto text-krem drop-shadow" aria-hidden />}
            </button>
          ))}
        </div>
      )}

      {penuh && (
        <div role="dialog" aria-modal="true" aria-label="Foto layar penuh" className="anim-latar fixed inset-0 z-30 flex items-center justify-center bg-[rgba(40,24,8,.92)]">
          <button ref={tutup} type="button" onClick={() => setPenuh(false)} aria-label="Tutup" className="kaca-terang absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full text-mocha-900"><X size={20} aria-hidden /></button>
          {media[i]?.tipe === "foto" ? (
            <div key={i} className="anim-skala relative h-[86vh] w-[92vw] max-w-[1100px]">
              <Image src={media[i].url} alt={alt} fill sizes="100vw" quality={85} className="object-contain" />
            </div>
          ) : null}
          {fotoSaja.length > 1 && (
            <>
              <button type="button" onClick={() => setI((x) => Math.max(x - 1, 0))} aria-label="Sebelumnya" className="kaca-terang absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-mocha-900"><ChevronLeft size={20} aria-hidden /></button>
              <button type="button" onClick={() => setI((x) => Math.min(x + 1, media.length - 1))} aria-label="Berikutnya" className="kaca-terang absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-mocha-900"><ChevronRight size={20} aria-hidden /></button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
