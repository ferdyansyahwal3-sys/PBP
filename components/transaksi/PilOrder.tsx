import type { StatusOrder } from "@/lib/hitung/types";

const TITIK: Record<StatusOrder, string> = {
  menunggu_pembayaran: "bg-karamel", menunggu_konfirmasi: "bg-mocha-700", dibayar: "bg-zaitun", dikemas: "bg-mocha-900",
  dikirim: "bg-mocha-900", selesai: "bg-zaitun", batal: "bg-sold", kedaluwarsa: "bg-sold", retur: "bg-bata",
};

/** Pil status transaksi: titik + teks (tidak pernah warna saja), gaya PilStatus solid. */
export function PilOrder({ status, label, besar = false }: { status: StatusOrder; label: string; besar?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-[7px] rounded-pil border border-sand bg-putih-hangat font-medium text-mocha-900 ${besar ? "px-[18px] py-2.5 text-base" : "px-3 py-1.5 text-[13px]"}`}>
      <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${TITIK[status]}`} aria-hidden />
      {label}
    </span>
  );
}
