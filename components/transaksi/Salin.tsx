"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** Tombol salin kecil (DESIGN §3.13): "Salin" → "Tersalin" 1,5 detik. */
export function Salin({ teks, label }: { teks: string; label: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try { await navigator.clipboard.writeText(teks); setOk(true); setTimeout(() => setOk(false), 1500); } catch { /* ditolak */ }
      }}
      className="tombol-tekan inline-flex h-10 items-center gap-1.5 rounded-pil border border-mocha-900 px-4 text-sm font-medium"
    >
      {ok ? <Check size={15} strokeWidth={1.8} aria-hidden /> : <Copy size={15} strokeWidth={1.6} aria-hidden />}
      {ok ? "Tersalin" : label}
    </button>
  );
}
