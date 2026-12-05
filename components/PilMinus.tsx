/**
 * Keterangan "Minus" di foto kartu ular yang punya `minus_info` (Revisi 1, U1; tidak di hero, permintaan Ferdy).
 * Bentuk dan tembus pandangnya disamakan dengan pil status di foto (mis. Dibooking, alpha .86), warnanya merah.
 */
export function PilMinus({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-pil bg-[rgba(220,38,30,.86)] px-[9px] py-1 text-[11px] font-medium text-white lg:px-3 lg:py-1.5 lg:text-[13px] ${className}`}>
      Minus
    </span>
  );
}
