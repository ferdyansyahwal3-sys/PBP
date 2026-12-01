import type { Metadata } from "next";
import { Search } from "lucide-react";
import Link from "next/link";
import { AksiBukti } from "@/components/transaksi/admin/AksiBukti";
import { PilOrder } from "@/components/transaksi/PilOrder";
import { formatRupiah, formatWaktu, linkWA } from "@/lib/format";
import { templateWA } from "@/lib/hitung/wa";
import { repoTransaksi } from "@/lib/repo/transaksi";
import type { TabTransaksi } from "@/lib/repo/transaksi-types";

export const metadata: Metadata = { title: "Transaksi" };
type SP = { tab?: string; status?: string; q?: string; dari?: string; sampai?: string };

const TAB: { id: TabTransaksi; label: string }[] = [
  { id: "pembelian", label: "Pembelian" }, { id: "menunggu", label: "Menunggu konfirmasi" }, { id: "po", label: "PO" }, { id: "booking", label: "Booking" },
];
const STATUS = [["aktif", "Aktif"], ["selesai", "Selesai"], ["batal", "Batal"], ["kedaluwarsa", "Kedaluwarsa"], ["semua", "Semua"]] as const;
const pil = "rounded-pil border border-sand bg-putih-hangat px-4 py-2.5 text-[15px]";

export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const tab = (TAB.find((t) => t.id === sp.tab)?.id ?? "menunggu") as TabTransaksi;
  const status = (STATUS.find(([s]) => s === sp.status)?.[0] ?? (tab === "menunggu" ? "aktif" : "aktif")) as "aktif" | "selesai" | "batal" | "kedaluwarsa" | "semua";
  const [baris, badge] = await Promise.all([
    repoTransaksi.daftar(tab, { status, q: sp.q, dari: sp.dari, sampai: sp.sampai }),
    repoTransaksi.hitungTab(),
  ]);
  const h3 = tab === "booking" ? baris.filter((b) => b.h3) : [];

  return (
    <div className="mx-auto max-w-[1100px]">
      <h1 className="font-display text-[36px] font-semibold leading-none">Transaksi</h1>
      <nav aria-label="Sub-halaman transaksi" className="noscroll mt-6 flex gap-6 overflow-x-auto border-b border-sand">
        {TAB.map((t) => (
          <Link key={t.id} href={`/admin/transaksi?tab=${t.id}`} aria-current={tab === t.id ? "page" : undefined} className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 pb-3 pt-2 text-[15px] ${tab === t.id ? "border-mocha-900 font-medium" : "border-transparent text-mocha-700"}`}>
            {t.label}
            {badge[t.id] > 0 && <span className="rounded-pil border border-mocha-900 bg-krem px-2 text-[11px] font-semibold leading-5">{badge[t.id]}</span>}
          </Link>
        ))}
      </nav>

      <form className="mt-5 flex flex-wrap items-center gap-2.5" action="/admin/transaksi">
        <input type="hidden" name="tab" value={tab} />
        <div className="relative min-w-[200px] flex-1 lg:max-w-[320px]">
          <Search size={18} strokeWidth={1.6} className="absolute left-4 top-1/2 -translate-y-1/2 text-mocha-700" aria-hidden />
          <input name="q" defaultValue={sp.q} placeholder="Cari kode, nama, HP" aria-label="Cari transaksi" className={`${pil} h-[46px] w-full pl-11`} />
        </div>
        <select name="status" defaultValue={status} aria-label="Filter status" className={pil}>{STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <input type="date" name="dari" defaultValue={sp.dari} aria-label="Dari tanggal" className={pil} />
        <input type="date" name="sampai" defaultValue={sp.sampai} aria-label="Sampai tanggal" className={pil} />
        <button className="tombol-tekan rounded-pil px-6 py-2.5 text-[15px] font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Terapkan</button>
      </form>

      {h3.length > 0 && (
        <section aria-label="Booking hampir jatuh tempo" className="mt-6 rounded-[22px] border border-sand bg-linen p-4">
          <h2 className="font-display text-xl font-semibold">Hampir jatuh tempo (H-3)</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {h3.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 text-[15px]">
                <Link href={`/admin/transaksi/${b.id}`} className="font-medium">{b.nama} · {b.ular?.nama} · {b.sisaHari} hari lagi</Link>
                <a target="_blank" rel="noreferrer" href={linkWA(b.hp, templateWA("pengingat_h3", { nama: b.nama, kode: b.kode, ular: b.ular?.nama ?? "ular", tipe: b.tipe, total: b.nominal, sisa: 0, dp: null, sisaHari: b.sisaHari, rp: formatRupiah, origin: "" }))} className="tombol-tekan rounded-pil border border-mocha-900 px-4 py-2 text-sm font-medium">WA pengingat</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {baris.length === 0 ? (
        <p className="mt-12 text-center text-mocha-700">{tab === "menunggu" ? "Tidak ada bukti yang menunggu konfirmasi." : "Tidak ada transaksi yang cocok."}</p>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {baris.map((b) => (
            <li key={b.id} className="rounded-[18px] border border-sand bg-putih-hangat p-4 lg:rounded-[22px]">
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                <div className="min-w-0">
                  <Link href={`/admin/transaksi/${b.id}`} className="tabular text-[15px] font-semibold tracking-[.5px]">{b.kode}</Link>
                  <p className="font-display text-xl font-semibold leading-tight">{b.ular?.nama ?? "Ular dihapus"}</p>
                  <p className="text-sm text-mocha-700">{b.nama} · {b.hp} · {b.tipe === "order" ? "Order" : b.tipe === "po" ? "PO" : "Booking"}</p>
                </div>
                <div className="flex flex-col items-start gap-1.5 lg:items-end">
                  <PilOrder status={b.status} label={b.label} />
                  <p className="tabular text-[15px] font-semibold">{formatRupiah(b.nominal)}</p>
                  <p className="text-[13px] text-mocha-700">{formatWaktu(b.dibuat_pada)}</p>
                </div>
              </div>
              {(b.sisaHari !== null || b.kedaluwarsa || b.refundBelum) && (
                <p className="mt-2 text-sm text-mocha-700">
                  {b.sisaHari !== null && <>Sisa masa booking {b.sisaHari} hari{b.h3 ? " · H-3" : ""}. </>}
                  {b.kedaluwarsa && b.tipe === "booking" && <>Kedaluwarsa, DP hangus. </>}
                  {b.refundBelum && b.tipe !== "booking" && <>Refund belum ditandai selesai. </>}
                </p>
              )}
              {b.bukti && (
                <div className="mt-4 border-t border-sand pt-4">
                  <AksiBukti paymentId={b.bukti.paymentId} jenis={b.bukti.jenis} nominal={b.bukti.nominal} path={b.bukti.path} rekening={b.bukti.rekening} ringkas />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
