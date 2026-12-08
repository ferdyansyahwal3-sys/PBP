"use client";
import { createElement, useEffect, useRef } from "react";

/** Daftar hanya setinggi `hp` baris (`laptop` baris di layar lebar), sisanya digulir. Tinggi diukur dari barisnya sendiri. */
export function useBatasBaris<T extends HTMLElement = HTMLUListElement>(hp: number, laptop = hp) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const ukur = () => {
      const el = ref.current;
      if (!el) return;
      const n = matchMedia("(min-width: 1024px)").matches ? laptop : hp;
      const baris = el.tagName === "UL" ? el.children : el.querySelectorAll("tbody tr");
      const lebih = n > 0 && baris.length > n && el.offsetParent !== null;
      // Scrollbar dipasang dulu baru diukur: lebarnya berkurang, teks bisa turun baris.
      el.style.maxHeight = "";
      el.style.overflowY = lebih ? "scroll" : "";
      if (lebih) el.style.maxHeight = `${baris[n - 1].getBoundingClientRect().bottom - el.getBoundingClientRect().top + el.scrollTop + el.offsetHeight - el.clientHeight}px`;
    };
    ukur();
    addEventListener("resize", ukur);
    return () => removeEventListener("resize", ukur);
  });
  return ref;
}

/** Daftar (`ul`) atau pembungkus tabel (`div`) yang dibatasi barisnya, untuk dipakai dari komponen server. */
export function Gulir({ tag = "ul", hp = 3, laptop = 4, className, children }: { tag?: "ul" | "div"; hp?: number; laptop?: number; className?: string; children: React.ReactNode }) {
  const ref = useBatasBaris<HTMLElement>(hp, laptop);
  return createElement(tag, { ref, className }, children);
}
