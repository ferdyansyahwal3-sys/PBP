"use client";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { createContext, useCallback, useContext, useState } from "react";

type T = { id: number; teks: string; gagal: boolean };
const Ctx = createContext<(teks: string, gagal?: boolean) => void>(() => {});
export const useToast = () => useContext(Ctx);

/** Toast: pil mocha; gagal = garis kiri bata + ikon (tidak hanya warna). Kanan-bawah desktop, atas HP. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [daftar, setDaftar] = useState<T[]>([]);
  const tampil = useCallback((teks: string, gagal = false) => {
    const id = Date.now() + Math.random();
    setDaftar((d) => [...d, { id, teks, gagal }]);
    setTimeout(() => setDaftar((d) => d.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <Ctx.Provider value={tampil}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 top-4 z-40 flex flex-col items-center gap-2 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:top-auto lg:items-end" role="status" aria-live="polite">
        {daftar.map((t) => (
          <div key={t.id} className={`anim-toast flex items-center gap-2.5 rounded-pil bg-mocha-900 px-5 py-3 text-[15px] text-krem ${t.gagal ? "border-l-4 border-bata" : ""}`}>
            {t.gagal ? <AlertCircle size={18} aria-hidden /> : <CheckCircle2 size={18} aria-hidden />}
            {t.teks}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
