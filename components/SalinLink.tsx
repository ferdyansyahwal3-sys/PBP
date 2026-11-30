"use client";
import { Check, Link2 } from "lucide-react";
import { useState } from "react";

export function SalinLink({ className = "" }: { className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try { await navigator.clipboard.writeText(window.location.href); setOk(true); setTimeout(() => setOk(false), 1500); } catch { /* clipboard ditolak */ }
      }}
      className={`flex items-center gap-2 text-[15px] text-mocha-700 hover:text-mocha-500 ${className}`}
    >
      {ok ? <Check size={16} strokeWidth={1.8} aria-hidden /> : <Link2 size={16} strokeWidth={1.8} aria-hidden />}
      <span aria-live="polite">{ok ? "Tersalin" : "Salin link"}</span>
    </button>
  );
}
