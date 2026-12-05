/**
 * Keterangan "Minus" di foto kartu ular yang punya `minus_info` (Revisi 1, U1; tidak di hero, permintaan Ferdy).
 * Gaya kaca merah ala Apple: merah tembus pandang + blur. Alfa .72 supaya teks putih tetap terbaca di foto terang.
 */
export function PilMinus({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-pil border border-white/30 bg-[rgba(190,40,32,.72)] px-2.5 py-1 text-[11px] font-medium tracking-[.2px] text-white backdrop-blur-md backdrop-saturate-150 lg:px-3 lg:py-1.5 lg:text-[13px] ${className}`}>
      Minus
    </span>
  );
}
