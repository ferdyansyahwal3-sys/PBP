import type { Metadata } from "next";
import { CalendarDays, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FotoKosong } from "@/components/FotoKosong";
import { KepalaHalaman } from "@/components/admin/KepalaHalaman";
import { PilOrder } from "@/components/transaksi/PilOrder";
import { formatRupiah, formatWaktu, linkWA } from "@/lib/format";
import { templateWA } from "@/lib/hitung/wa";
import { repoTransaksi } from "@/lib/repo/transaksi";
import type { TabTransaksi } from "@/lib/repo/transaksi-types";

import { TabGeser } from "@/components/transaksi/admin/TabGeser";
import { KalenderFilter } from "@/components/transaksi/admin/KalenderFilter";

import "@/components/transaksi/admin/d2.css";

export const metadata: Metadata = { title: "Transaksi" };
type SP = { tab?: string; status?: string; q?: string; dari?: string; sampai?: string };

const TAB: { id: TabTransaksi; label: string }[] = [
  { id: "semua", label: "Semua" }, { id: "pembelian", label: "Pembelian" }, { id: "menunggu", label: "Menunggu konfirmasi" }, { id: "po", label: "PO" }, { id: "booking", label: "Booking" },
];
const STATUS = [["aktif", "Aktif"], ["selesai", "Selesai"], ["batal", "Batal"], ["kedaluwarsa", "Kedaluwarsa"], ["semua", "Semua"]] as const;
const pil = "h-9 rounded-pil border border-sand bg-putih-hangat px-3 text-[13.5px]";

export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const tab = (TAB.find((t) => t.id === sp.tab)?.id ?? "menunggu") as TabTransaksi;
  const status = (STATUS.find(([s]) => s === sp.status)?.[0] ?? (tab === "semua" ? "semua" : "aktif")) as "aktif" | "selesai" | "batal" | "kedaluwarsa" | "semua";
  const [baris, badge] = await Promise.all([
    repoTransaksi.daftar(tab, { status, q: sp.q, dari: sp.dari, sampai: sp.sampai }),
    repoTransaksi.hitungTab(),
  ]);
  const h3 = tab === "booking" ? baris.filter((b) => b.h3) : [];
  const ke = (s: string, tanpaTanggal = false) => {
    const q = new URLSearchParams({ tab, status: s });
    if (sp.q) q.set("q", sp.q);
    if (!tanpaTanggal && sp.dari) q.set("dari", sp.dari);
    if (!tanpaTanggal && sp.sampai) q.set("sampai", sp.sampai);
    return `/admin/transaksi?${q}`;
  };

  return (
    <div className="d2 mx-auto max-w-[1100px]">
      <KepalaHalaman>
        <h1 className="font-display text-[40px] font-semibold leading-none lg:text-[48px]">Transaksi</h1>
        <p className="mt-3 text-[15px]" style={{ color: "var(--d-redup)" }}>{badge.menunggu > 0 ? `${badge.menunggu} bukti menunggu konfirmasi.` : "Tidak ada bukti yang menunggu."}</p>
      </KepalaHalaman>
      <TabGeser aktif={tab} className="d-kaca noscroll mt-6 flex gap-1 overflow-x-auto p-1.5">
        {TAB.map((t) => (
          <Link key={t.id} href={`/admin/transaksi?tab=${t.id}`} aria-current={tab === t.id ? "page" : undefined} className={`flex h-10 shrink-0 grow items-center justify-center gap-2 rounded-pil px-4 text-[14px] ${tab === t.id ? "d-tombolEmas font-semibold" : "d-baris text-mocha-700"}`}>
            {t.label}
            {badge[t.id] > 0 && <span className="d-chip d-jingga">{badge[t.id]}</span>}
          </Link>
        ))}
      </TabGeser>

      <form key={`${tab}|${status}|${sp.q ?? ""}|${sp.dari ?? ""}|${sp.sampai ?? ""}`} className="mt-4 flex flex-col gap-2.5" action="/admin/transaksi">
        <input type="hidden" name="tab" value={tab} />
        <input type="hidden" name="status" value={status} />
        <div className="relative lg:max-w-[380px]">
          <input name="q" defaultValue={sp.q} placeholder="Cari kode, nama, HP" aria-label="Cari transaksi" className={`${pil} !h-11 w-full !pl-4 !pr-12`} />
          <button aria-label="Cari" className="d-tombolEmas tombol-tekan absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-full"><Search size={16} strokeWidth={1.8} aria-hidden /></button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {tab !== "menunggu" && STATUS.map(([v, l]) => (
            <Link key={v} href={ke(v)} aria-current={status === v ? "true" : undefined} className={`flex h-8 items-center rounded-pil px-3 text-[13px] ${status === v ? "d-tombolEmas font-semibold" : "d-tombolSub"}`}>{l}</Link>
          ))}
          <span className="lg:hidden"><KalenderFilter dasar={ke(status, true).split("?")[1]} dari={sp.dari} sampai={sp.sampai} /></span>
          <details open={!!(sp.dari || sp.sampai)} className="hidden open:w-full lg:block">
            <summary className="d-tombolSub flex h-8 w-fit cursor-pointer list-none items-center gap-1.5 rounded-pil px-3 text-[13px] [&::-webkit-details-marker]:hidden"><CalendarDays size={14} strokeWidth={1.8} aria-hidden /> Tanggal</summary>
            <div className="flex w-full flex-wrap items-center gap-2 pt-1">
              <input type="date" name="dari" defaultValue={sp.dari} aria-label="Dari tanggal" className={pil} />
              <span className="text-[13px] text-mocha-700">sampai</span>
              <input type="date" name="sampai" defaultValue={sp.sampai} aria-label="Sampai tanggal" className={pil} />
              <button className="d-tombolEmas tombol-tekan h-9 rounded-pil px-4 text-[13.5px] font-semibold">Terapkan</button>
              {(sp.dari || sp.sampai) && <Link href={ke(status, true)} className="text-[13px] text-mocha-700 underline">Hapus tanggal</Link>}
            </div>
          </details>
        </div>
      </form>

      {h3.length > 0 && (
        <section aria-label="Booking hampir jatuh tempo" className="d-kaca mt-6 p-4">
          <h2 className="font-display text-xl font-semibold">Hampir jatuh tempo (H-3)</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {h3.map((b) => (
              <li key={b.id} className="d-sub flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[15px]">
                <Link href={`/admin/transaksi/${b.id}`} className="font-medium">{b.nama} · {b.ular?.nama} · {b.sisaHari} hari lagi</Link>
                <a target="_blank" rel="noreferrer" href={linkWA(b.hp, templateWA("pengingat_h3", { nama: b.nama, kode: b.kode, ular: b.ular?.nama ?? "ular", tipe: b.tipe, total: b.nominal, sisa: 0, dp: null, sisaHari: b.sisaHari, rp: formatRupiah, origin: "" }))} className="d-tombolSub tombol-tekan rounded-pil px-4 py-2 text-sm font-medium">WA pengingat</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {baris.length === 0 ? (
        <p className="d-kaca mt-6 p-8 text-center text-mocha-700">{tab === "menunggu" ? "Tidak ada bukti yang menunggu konfirmasi." : "Tidak ada transaksi yang cocok."}</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 items-start gap-3 md:grid-cols-3 lg:gap-4 xl:grid-cols-4">
          {baris.map((b) => (
            <li key={b.id} className="d-kaca flex flex-col p-2 lg:p-2.5">
              <Link href={`/admin/transaksi/${b.id}`} className="tombol-tekan block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[16px]">
                  {b.ular?.foto
                    ? <Image src={b.ular.foto} alt={b.ular.nama} fill sizes="(min-width:1280px) 260px, (min-width:768px) 33vw, 50vw" className="object-cover" />
                    : <FotoKosong teks={false} />}
                  <div className="d2-pil absolute left-2 top-2 flex max-w-[calc(100%-16px)] flex-col items-start gap-1.5">
                    <PilOrder status={b.status} label={b.label} />
                    {b.bukti?.tambahan && <PilOrder status="menunggu_pembayaran" label="Ongkir tambahan" />}
                  </div>
                </div>
                <div className="px-1 pt-2.5">
                  <h2 className="truncate font-display text-xl font-semibold leading-tight">{b.ular?.nama ?? "Ular dihapus"}</h2>
                  <p className="mt-0.5 truncate text-sm font-medium">{b.nama}</p>
                  <p className="tabular mt-1.5 text-[15px] font-semibold">{formatRupiah(b.nominal)}</p>
                  <p className="text-xs text-mocha-700">{b.tipe === "order" ? "Order" : b.tipe === "po" ? "PO" : "Booking"} · {formatWaktu(b.dibuat_pada)}</p>
                </div>
              </Link>
              {(b.sisaHari !== null || (b.kedaluwarsa && b.tipe === "booking") || (b.refundBelum && b.tipe !== "booking")) && (
                <p className="mt-1.5 px-1 text-xs text-mocha-700">
                  {b.sisaHari !== null && <>Sisa masa booking {b.sisaHari} hari{b.h3 ? " · H-3" : ""}. </>}
                  {b.kedaluwarsa && b.tipe === "booking" && <>Kedaluwarsa, DP hangus. </>}
                  {b.refundBelum && b.tipe !== "booking" && <>Refund belum ditandai selesai. </>}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
