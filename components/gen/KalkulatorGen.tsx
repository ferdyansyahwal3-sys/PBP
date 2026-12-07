"use client";
import { Calculator, Info, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { CONTOH, type ContohPasangan } from "@/lib/gen/contoh";
import { hitungAnak } from "@/lib/gen/hitung";
import type { DataGen, GalatHitung, HasilHitung, Pilihan } from "@/lib/gen/tipe";
import { HasilGen, type ModeHasil } from "./HasilGen";
import { PanelInduk } from "./PanelInduk";

/** Kalkulator gen: dua panel induk → daftar peluang anak. Hitungan jalan di peramban, data dari server. */
export function KalkulatorGen({ data, genAwal }: { data: DataGen; genAwal?: string }) {
  // genAwal: dari tombol "Uji di kalkulator" di admin
  const [jantan, setJantan] = useState<Pilihan[]>(() => (data.genes.some((g) => g.nama === genAwal) ? [{ gen: genAwal!, bentuk: "visual" }] : []));
  const [betina, setBetina] = useState<Pilihan[]>([]);
  const [hasil, setHasil] = useState<HasilHitung | GalatHitung | null>(null);
  const [mode, setMode] = useState<ModeHasil>("tampilan");
  const blokHasil = useRef<HTMLDivElement>(null);

  const ubah = (set: (p: Pilihan[]) => void) => (p: Pilihan[]) => { set(p); setHasil(null); };
  const kosong = jantan.length === 0 && betina.length === 0;

  const hitung = (j = jantan, b = betina) => {
    setHasil(hitungAnak(data, j, b));
    requestAnimationFrame(() => {
      const kurang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      blokHasil.current?.scrollIntoView({ behavior: kurang ? "auto" : "smooth", block: "start" });
      blokHasil.current?.focus({ preventScroll: true });
    });
  };
  const pakai = (c: ContohPasangan) => { setJantan(c.jantan); setBetina(c.betina); hitung(c.jantan, c.betina); };
  const reset = () => { setJantan([]); setBetina([]); setHasil(null); };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-sm font-medium text-mocha-700">Contoh cepat</span>
        {CONTOH.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => pakai(c)}
            className="tombol-tekan min-h-[44px] cursor-pointer rounded-pil border border-sand bg-putih-hangat px-5 text-[15px] transition-colors duration-150 hover:border-mocha-700"
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2 lg:gap-6">
        <PanelInduk judul="Induk jantan" genes={data.genes} pilihan={jantan} onUbah={ubah(setJantan)} />
        <PanelInduk judul="Induk betina" genes={data.genes} pilihan={betina} onUbah={ubah(setBetina)} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => hitung()}
          disabled={kosong}
          className="tombol-tekan inline-flex min-h-[52px] flex-1 cursor-pointer whitespace-nowrap items-center justify-center gap-2.5 rounded-pil px-8 text-base font-medium text-krem disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
          style={{ background: "var(--g-tombol)" }}
        >
          <Calculator size={19} strokeWidth={1.6} aria-hidden /> Hitung peluang
        </button>
        <button
          type="button"
          onClick={reset}
          className="tombol-tekan inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-pil border border-mocha-900 px-7 text-base font-medium"
        >
          <RotateCcw size={18} strokeWidth={1.6} aria-hidden /> Reset
        </button>
      </div>
      {kosong && <p className="mt-3 text-sm text-mocha-700">Pilih minimal satu gen di salah satu induk untuk mulai menghitung.</p>}

      <p className="mt-5 flex items-start gap-2 text-sm leading-[1.55] text-mocha-700">
        <Info size={17} strokeWidth={1.6} className="mt-[2px] shrink-0" aria-hidden />
        <span>
          <span className="font-medium text-mocha-900">Perkiraan peluang, bukan jaminan.</span> Hasil nyata bisa berbeda, apalagi dalam satu clutch yang jumlah telurnya sedikit.
        </span>
      </p>

      <div ref={blokHasil} tabIndex={-1} aria-live="polite" className="mt-10 scroll-mt-6 outline-none">
        {hasil && (
          <div>
            <h2 className="font-display text-[32px] font-medium leading-none lg:text-[44px]">Kemungkinan anak</h2>
            <div className="mt-5 rounded-[22px] border border-sand bg-putih-hangat p-5 lg:p-6">
              {hasil.ok ? (
                <HasilGen hasil={hasil} mode={mode} onMode={setMode} />
              ) : (
                <p className="flex items-start gap-3 text-[15px] leading-[1.6] text-bata" role="alert">
                  <Info size={20} strokeWidth={1.6} className="mt-[2px] shrink-0" aria-hidden />
                  <span>{hasil.pesan}</span>
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
