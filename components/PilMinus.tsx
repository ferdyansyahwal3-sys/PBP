/**
 * Keterangan "Minus" di foto kartu ular yang punya `minus_info` (Revisi 1, U1; tidak di hero, permintaan Ferdy).
 * Gaya kaca merah ala Apple: merah tembus pandang + blur. Bayangan teks tipis supaya tulisan putih tetap terbaca di foto terang.
 */
export function PilMinus({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-pil border border-white/30 bg-[rgba(220,38,30,.56)] px-2.5 py-1 text-[11px] font-medium tracking-[.2px] text-white [text-shadow:0_1px_2px_rgba(0,0,0,.35)] backdrop-blur-md backdrop-saturate-150 lg:px-3 lg:py-1.5 lg:text-[13px] ${className}`}>
      Minus
    </span>
  );
}
