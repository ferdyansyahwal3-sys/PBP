"use client";
import { Check, Share2 } from "lucide-react";
import { useState } from "react";

/** Tombol bagikan bulat: menyalin link halaman ular. */
export function SalinLink({ className = "" }: { className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try { await navigator.clipboard.writeText(window.location.href); setOk(true); setTimeout(() => setOk(false), 1500); } catch { /* clipboard ditolak */ }
      }}
      aria-label={ok ? "Link tersalin" : "Salin link ular ini"}
      className={`flex h-11 w-11 items-center justify-center rounded-full border border-sand bg-putih-hangat text-mocha-900 ${className}`}
    >
      {ok ? <Check size={18} strokeWidth={1.8} aria-hidden /> : <Share2 size={18} strokeWidth={1.6} aria-hidden />}
      <span className="sr-only" aria-live="polite">{ok ? "Tersalin" : ""}</span>
    </button>
  );
}
