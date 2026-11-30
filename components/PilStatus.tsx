import type { KodeStatus, StatusUlar } from "@/lib/types";

const TITIK: Record<KodeStatus, string> = {
  ready: "bg-zaitun",
  po: "bg-karamel",
  po_dipesan: "bg-karamel",
  dibooking: "bg-mocha-900",
  ditahan: "bg-mocha-700",
  sold: "bg-sold",
};

/** Pil status: titik warna + teks (tidak pernah warna saja). `solid` untuk area di luar foto (DESIGN §3.8). */
export function PilStatus({ status, solid = false, besar = false }: { status: StatusUlar; solid?: boolean; besar?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-[7px] rounded-pil text-mocha-900 ${
        besar ? "px-[18px] py-2.5 text-base" : "px-[9px] py-1 text-[11px] lg:px-3 lg:py-1.5 lg:text-[13px]"
      } font-medium ${solid ? "border border-sand bg-putih-hangat" : "bg-[rgba(255,253,249,.86)]"}`}
    >
      <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${TITIK[status.kode]}`} aria-hidden />
      {status.label}
    </span>
  );
}
