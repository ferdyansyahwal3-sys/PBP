/** Keterangan "Minus" pada kartu/poster ular yang punya `minus_info` (Revisi 1, U1). Rinciannya di halaman ular. */
export function PilMinus({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-pil bg-bata px-[9px] py-1 text-[11px] font-medium text-krem lg:px-3 lg:py-1.5 lg:text-[13px] ${className}`}>
      Minus
    </span>
  );
}
