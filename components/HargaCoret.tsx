import { formatRupiah } from "@/lib/format";

/** Harga lama yang dicoret (promo), mendampingi harga asli. Hanya tampilan: yang dibayar tetap `harga`. */
export function HargaCoret({ ular, className = "" }: { ular: { harga: number; harga_coret: number | null }; className?: string }) {
  if (!ular.harga_coret || ular.harga_coret <= ular.harga) return null;
  return (
    <s className={`whitespace-nowrap font-normal opacity-70 ${className}`}>
      <span className="sr-only">Harga sebelumnya </span>
      {formatRupiah(ular.harga_coret)}
    </s>
  );
}
