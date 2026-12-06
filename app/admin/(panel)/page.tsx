import type { Metadata } from "next";
import { CalendarClock, CheckCircle2, Clock, Plus, ReceiptText, RotateCcw, Store, Wallet } from "lucide-react";
import Link from "next/link";
import { AksiBukti } from "@/components/transaksi/admin/AksiBukti";
import { KartuAngka } from "@/components/admin/dashboard/KartuAngka";
import { formatRupiah, formatWaktu, linkWA } from "@/lib/format";
import { templateWA } from "@/lib/hitung/wa";
import { ambilDashboard } from "@/lib/repo/dashboard";
import type { BarisTransaksi } from "@/lib/repo/transaksi-types";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const tombolWA = "tombol-tekan inline-flex h-11 items-center justify-center rounded-pil border border-mocha-900 px-5 text-[15px] font-medium";
const tombolLihat = "tombol-tekan inline-flex h-11 items-center justify-center rounded-pil border border-sand bg-putih-hangat px-5 text-[15px] font-medium";
const kartu = "rounded-[18px] border border-sand bg-putih-hangat p-4 lg:rounded-[22px]";

function sisaWaktu(iso: string) {
  const m = Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 60_000));
  return m >= 60 ? `${Math.floor(m / 60)} jam ${m % 60} menit` : `${m} menit`;
}
function wa(b: BarisTransaksi, jenis: "pengingat_h3" | "pengingat_bayar", dp: number | null = null) {
  return linkWA(b.hp, templateWA(jenis, { nama: b.nama, kode: b.kode, ular: b.ular?.nama ?? "ular", tipe: b.tipe, total: b.nominal, sisa: 0, dp, sisaHari: b.sisaHari, rp: formatRupiah, origin: "" }));
}
function Judul({ ikon: Ikon, teks, n }: { ikon: typeof Clock; teks: string; n: number }) {
  return <h3 className="mb-2 mt-6 flex items-center gap-2 text-[15px] font-semibold first:mt-0"><Ikon size={18} strokeWidth={1.6} aria-hidden /> {teks} <span className="rounded-pil border border-mocha-900 bg-krem px-2 text-[11px] font-semibold leading-5">{n}</span></h3>;
}
function Kepala({ b, info }: { b: BarisTransaksi; info: string }) {
  return (
    <div className="min-w-0">
      <Link href={`/admin/transaksi/${b.id}`} className="tabular text-[15px] font-semibold tracking-[.5px]">{b.kode}</Link>
      <p className="font-display text-xl font-semibold leading-tight">{b.ular?.nama ?? "Ular dihapus"}</p>
      <p className="text-sm text-mocha-700">{b.nama} · {info}</p>
    </div>
  );
}

export default async function Page() {
  const d = await ambilDashboard();
  const { menunggu, tahanan, h3, refund } = d.tindakan;
  const jumlah = menunggu.length + tahanan.length + h3.length + refund.length;
  const hari = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date());
  const bulan = new Intl.DateTimeFormat("id-ID", { month: "long", timeZone: "Asia/Jakarta" }).format(new Date());

  return (
    <div className="mx-auto max-w-[1100px]">
      <h1 className="font-display text-[36px] font-semibold leading-none">Dashboard</h1>
      <p className="mt-2 text-[15px] text-mocha-700">{hari}</p>

      <section aria-label="Angka utama" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <KartuAngka label="Ular ready" nilai={String(d.angka.ularReady)} href="/admin/ular" />
        <KartuAngka label="Booking aktif" nilai={String(d.angka.bookingAktif)} href="/admin/transaksi?tab=booking" />
        <KartuAngka label="Menunggu konfirmasi" nilai={String(d.angka.menungguKonfirmasi)} href="/admin/transaksi?tab=menunggu" />
        <KartuAngka label={`Omzet bersih ${bulan}`} nilai={formatRupiah(d.angka.omzetBersih)} ket="Lihat transaksi" lebar href="/admin/transaksi?tab=pembelian&status=semua" />
      </section>

      <section aria-label="Aksi cepat" className="mt-6 flex flex-wrap gap-2.5">
        <Link href="/admin/ular/baru" className="tombol-tekan inline-flex h-11 items-center gap-2 rounded-pil px-5 text-[15px] font-medium text-krem" style={{ background: "var(--g-tombol)" }}><Plus size={18} strokeWidth={1.6} aria-hidden /> Tambah ular</Link>
        <Link href="/admin/transaksi" className={`${tombolLihat} gap-2`}><ReceiptText size={18} strokeWidth={1.6} aria-hidden /> Lihat transaksi</Link>
        <Link href="/" target="_blank" className={`${tombolLihat} gap-2`}><Store size={18} strokeWidth={1.6} aria-hidden /> Lihat toko</Link>
      </section>

      <section aria-label="Perlu tindakan" className="mt-8">
        <h2 className="font-display text-[28px] font-semibold leading-tight">Perlu tindakan{jumlah > 0 && <span className="ml-2 text-[17px] font-normal text-mocha-700">{jumlah}</span>}</h2>

        {jumlah === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-2 rounded-[22px] border border-sand bg-putih-hangat px-6 py-12 text-center">
            <CheckCircle2 size={32} strokeWidth={1.4} className="text-mocha-700" aria-hidden />
            <p className="font-display text-2xl font-semibold">Semua beres</p>
            <p className="max-w-[360px] text-[15px] text-mocha-700">Tidak ada bukti yang menunggu, booking jatuh tempo, atau refund tertunda.</p>
          </div>
        ) : (
          <div className="mt-4">
            {menunggu.length > 0 && (
              <>
                <Judul ikon={Wallet} teks="Bukti menunggu konfirmasi" n={menunggu.length} />
                <ul className="flex flex-col gap-3">
                  {menunggu.map((b) => (
                    <li key={b.id} className={kartu}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <Kepala b={b} info={`${b.tipe === "order" ? "Order" : b.tipe === "po" ? "PO" : "Booking"} · ${formatWaktu(b.dibuat_pada)}`} />
                        <p className="tabular text-[15px] font-semibold">{formatRupiah(b.bukti?.nominal ?? b.nominal)}</p>
                      </div>
                      {b.bukti && <div className="mt-4 border-t border-sand pt-4"><AksiBukti paymentId={b.bukti.paymentId} jenis={b.bukti.jenis} nominal={b.bukti.nominal} path={b.bukti.path} rekening={b.bukti.rekening} ringkas /></div>}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {tahanan.length > 0 && (
              <>
                <Judul ikon={Clock} teks="Tahanan hampir habis" n={tahanan.length} />
                <ul className="flex flex-col gap-3">
                  {tahanan.map((b) => (
                    <li key={b.id} className={`${kartu} flex flex-wrap items-center justify-between gap-3`}>
                      <Kepala b={b} info={`sisa ${sisaWaktu(b.batasBayar)}, belum bayar`} />
                      <a target="_blank" rel="noreferrer" href={wa(b, "pengingat_bayar", b.dpNominal)} className={tombolWA}>WA pengingat bayar</a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {h3.length > 0 && (
              <>
                <Judul ikon={CalendarClock} teks="Booking H-3" n={h3.length} />
                <ul className="flex flex-col gap-3">
                  {h3.map((b) => (
                    <li key={b.id} className={`${kartu} flex flex-wrap items-center justify-between gap-3`}>
                      <Kepala b={b} info={`sisa masa booking ${b.sisaHari} hari`} />
                      <a target="_blank" rel="noreferrer" href={wa(b, "pengingat_h3")} className={tombolWA}>WA pengingat</a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {refund.length > 0 && (
              <>
                <Judul ikon={RotateCcw} teks="Refund belum ditandai selesai" n={refund.length} />
                <ul className="flex flex-col gap-3">
                  {refund.map((b) => (
                    <li key={b.id} className={`${kartu} flex flex-wrap items-center justify-between gap-3`}>
                      <Kepala b={b} info={`${b.label} · dibayar ${formatRupiah(b.dibayar)}`} />
                      <Link href={`/admin/transaksi/${b.id}`} className={tombolWA}>Buka detail</Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
