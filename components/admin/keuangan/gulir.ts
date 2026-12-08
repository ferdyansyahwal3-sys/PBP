"use client";
import { useEffect, useRef } from "react";

/** Daftar hanya setinggi `hp` baris (`laptop` baris di layar lebar), sisanya digulir. Tinggi diukur dari barisnya sendiri. */
export function useBatasBaris(hp: number, laptop = hp) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ukur = () => {
      const el = ref.current;
      if (!el) return;
      const n = matchMedia("(min-width: 1024px)").matches ? laptop : hp;
      const akhir = el.children[n - 1] as HTMLElement | undefined;
      const lebih = n > 0 && el.children.length > n && akhir;
      el.style.maxHeight = lebih ? `${akhir.getBoundingClientRect().bottom - el.getBoundingClientRect().top + el.scrollTop}px` : "";
      el.style.overflowY = lebih ? "auto" : "";
    };
    ukur();
    addEventListener("resize", ukur);
    return () => removeEventListener("resize", ukur);
  });
  return ref;
}
