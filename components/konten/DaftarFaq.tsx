"use client";
import { Search } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { AkordeonFaq } from "./AkordeonFaq";

type Item = { id: string; pertanyaan: string; jawaban: string; kategori: string | null };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const langgan = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/** FAQ lengkap: chip kategori + cari + accordion. `/faq#booking` membuka kategori Booking. */
export function DaftarFaq({ items }: { items: Item[] }) {
  const kategori = useMemo(() => [...new Set(items.map((i) => i.kategori).filter((k): k is string => !!k))], [items]);
  const hash = useSyncExternalStore(langgan, () => window.location.hash.slice(1), () => "");
  const [pilih, setPilih] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const dariHash = kategori.find((k) => slug(k) === hash) ?? "Semua";
  const aktif = pilih ?? dariHash;

  const cocok = items.filter((i) => {
    if (aktif !== "Semua" && i.kategori !== aktif) return false;
    const kata = q.trim().toLowerCase();
    return !kata || i.pertanyaan.toLowerCase().includes(kata) || i.jawaban.toLowerCase().includes(kata);
  });

  const chip = (k: string) => (
    <button
      key={k}
      type="button"
      aria-pressed={aktif === k}
      onClick={() => { setPilih(k); history.replaceState(null, "", k === "Semua" ? "/faq" : `/faq#${slug(k)}`); }}
      className={`tombol-tekan shrink-0 rounded-pil border px-5 py-2.5 text-[15px] transition-colors duration-150 ${
        aktif === k ? "border-mocha-900 font-medium text-krem" : "border-sand bg-putih-hangat"
      }`}
      style={aktif === k ? { background: "var(--g-tombol)" } : undefined}
    >
      {k}
    </button>
  );

  return (
    <div>
      <div className="relative">
        <Search size={20} strokeWidth={1.6} aria-hidden className="pointer-events-none absolute left-[18px] top-1/2 -translate-y-1/2 text-mocha-700" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Cari pertanyaan"
          placeholder="Cari pertanyaan"
          className="h-[50px] w-full rounded-pil border border-sand bg-putih-hangat pl-12 pr-5 text-[15px] text-mocha-900 lg:max-w-[420px]"
        />
      </div>
      {kategori.length > 0 && (
        <div role="group" aria-label="Kategori" className="noscroll -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0">
          {["Semua", ...kategori].map(chip)}
        </div>
      )}

      <div className="mt-6 lg:mt-8" aria-live="polite">
        {cocok.length > 0 ? (
          <AkordeonFaq items={cocok} />
        ) : (
          <div className="flex flex-col items-start gap-2 py-6">
            <p className="font-display text-[28px] font-semibold leading-tight">Tidak ada pertanyaan yang cocok</p>
            <p className="text-mocha-700">Coba kata lain atau pilih kategori Semua.</p>
            <button type="button" onClick={() => { setQ(""); setPilih("Semua"); history.replaceState(null, "", "/faq"); }} className="tombol-tekan mt-2 rounded-pil border border-mocha-900 px-8 py-[15px] font-medium">Reset</button>
          </div>
        )}
      </div>
    </div>
  );
}
