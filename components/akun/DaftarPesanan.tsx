import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { PilOrder } from "@/components/transaksi/PilOrder";
import { formatRupiah } from "@/lib/format";
import type { StatusOrder } from "@/lib/hitung/types";
import type { PesananAkun } from "@/lib/repo/akun-types";

const TIPE: Record<string, string> = { order: "Order", booking: "Booking", po: "PO" };
const tanggal = (iso: string) => new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

/** Pilihan pesanan milik akun di halaman Lacak (dipakai bila pembeli punya lebih dari satu). Tiap kartu membuka halaman lacaknya. */
export function DaftarPesanan({ pesanan }: { pesanan: PesananAkun[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {pesanan.map((p) => (
        <li key={p.kode}>
          <Link href={`/pesanan/${p.kode}`} className="tombol-tekan flex items-center gap-3 rounded-[22px] border border-sand bg-putih-hangat p-4">
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-xl font-semibold">{p.namaUlar}</p>
              <p className="text-[13px] text-mocha-700">{TIPE[p.tipe]} · <span className="tabular">{p.kode}</span> · {tanggal(p.dibuat_pada)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3"><PilOrder status={p.status as StatusOrder} label={p.label} /><span className="tabular text-[15px] font-medium">{formatRupiah(p.total)}</span></div>
            </div>
            <ChevronRight size={18} strokeWidth={1.6} aria-hidden className="shrink-0" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
