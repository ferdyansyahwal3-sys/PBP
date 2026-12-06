"use client";
import { Moon, Sun } from "lucide-react";
import { useState } from "react";

/** Ganti mode gelap/terang dashboard. Pilihan disimpan di cookie dan dibaca layout admin di server, jadi tidak berkedip saat dimuat ulang. */
export function TombolMode({ awal, className = "" }: { awal: "gelap" | "terang"; className?: string }) {
  const [mode, setMode] = useState(awal);
  const ganti = () => {
    const baru = mode === "gelap" ? "terang" : "gelap";
    setMode(baru);
    document.querySelector("[data-adm-mode]")?.setAttribute("data-adm-mode", baru);
    document.cookie = `pbp_adm_mode=${baru}; path=/; max-age=31536000; samesite=lax`;
  };
  const Ikon = mode === "gelap" ? Sun : Moon;
  const label = mode === "gelap" ? "Ganti ke mode terang" : "Ganti ke mode gelap";
  return (
    <button type="button" onClick={ganti} aria-label={label} title={label} className={`d-tombolKaca tombol-tekan flex h-10 w-10 items-center justify-center rounded-full ${className}`}>
      <Ikon size={18} strokeWidth={1.6} aria-hidden />
    </button>
  );
}
