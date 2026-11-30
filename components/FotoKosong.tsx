import { Camera } from "lucide-react";

/** Placeholder produksi untuk ular tanpa foto: gradasi sand + ikon kamera (DESIGN §3.7). */
export function FotoKosong({ teks = true }: { teks?: boolean }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[rgba(85,55,20,.38)]" style={{ background: "var(--g-foto-kosong)" }}>
      <Camera size={26} strokeWidth={1.2} aria-hidden />
      {teks && <span className="text-xs tracking-[1px]">Foto ular</span>}
    </div>
  );
}
