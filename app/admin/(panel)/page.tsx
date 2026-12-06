import type { Metadata } from "next";
import { ArrowRight, CalendarClock, CheckCircle2, Clock, PackageCheck, Plus, ReceiptText, RotateCcw, Store, TrendingUp, Wallet, Worm } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { Hiasan } from "@/components/Hiasan";
import { AksiBukti } from "@/components/transaksi/admin/AksiBukti";
import { Donat } from "@/components/admin/dashboard/Donat";
import { GrafikOmzet } from "@/components/admin/dashboard/GrafikOmzet";
import { GrafikTransaksi } from "@/components/admin/dashboard/GrafikTransaksi";
import { KalenderBooking } from "@/components/admin/dashboard/KalenderBooking";
import { TombolMode } from "@/components/admin/dashboard/TombolMode";
import { KartuAngka, type Delta } from "@/components/admin/dashboard/KartuAngka";
import { s } from "@/components/admin/dashboard/estetika";
import { formatRupiah, linkWA } from "@/lib/format";
import { templateWA } from "@/lib/hitung/wa";
import { ambilDashboard } from "@/lib/repo/dashboard";
import type { BarisTransaksi } from "@/lib/repo/transaksi-types";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const redup = { color: "var(--d-redup)" } as const;
const tombolKrem = "d-tombolSub tombol-tekan inline-flex h-10 items-center justify-center rounded-pil px-4 text-[14px] font-medium";
const JENIS = { order: "Order", booking: "Booking", po: "PO" } as const;

function chipStatus(st: BarisTransaksi["status"]) {
  if (st === "menunggu_pembayaran" || st === "menunggu_konfirmasi") return s.jingga;
  if (st === "selesai" || st === "dibayar") return s.naik;
  if (st === "batal" || st === "kedaluwarsa" || st === "retur") return s.turun;
  return s.netral;
}
function sisaWaktu(iso: string) {
  const m = Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 60_000));
  return m >= 60 ? `${Math.floor(m / 60)} jam ${m % 60} menit` : `${m} menit`;
}
function wa(b: BarisTransaksi, jenis: "pengingat_h3" | "pengingat_bayar", dp: number | null = null) {
  return linkWA(b.hp, templateWA(jenis, { nama: b.nama, kode: b.kode, ular: b.ular?.nama ?? "ular", tipe: b.tipe, total: b.nominal, sisa: 0, dp, sisaHari: b.sisaHari, rp: formatRupiah, origin: "" }));
}
const tgl = (iso: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" }).format(new Date(iso));
function Avatar({ nama }: { nama: string }) {
  return <span className={`${s.ikon} flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold`} aria-hidden>{nama.trim().charAt(0).toUpperCase() || "?"}</span>;
}
function Kartu({ judul, sub, aksi, children, className = "" }: { judul: string; sub?: string; aksi?: { href: string; teks: string }; children: React.ReactNode; className?: string }) {
  return (
    <section className={`${s.kaca} flex flex-col p-5 ${className}`}>
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0"><h2 className="font-display text-[24px] font-semibold leading-tight">{judul}</h2>{sub && <p className="mt-1 text-[13px]" style={redup}>{sub}</p>}</div>
        {aksi && <Link href={aksi.href} className="mt-1.5 flex shrink-0 items-center gap-1 text-[13px] hover:underline" style={redup}>{aksi.teks} <ArrowRight size={14} aria-hidden /></Link>}
      </header>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  );
}
function Sub({ ikon: Ikon, teks, n }: { ikon: typeof Clock; teks: string; n: number }) {
  return <h3 className="mb-3 mt-6 flex items-center gap-2 text-[13px] font-semibold first:mt-0" style={redup}><Ikon size={15} strokeWidth={1.7} aria-hidden /> {teks} <span className={`${s.chip} ${s.netral}`}>{n}</span></h3>;
}
const Tindakan = ({ b, info, children }: { b: BarisTransaksi; info: string; children: React.ReactNode }) => (
  <li className={`${s.sub} p-4`}>
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
      <Link href={`/admin/transaksi/${b.id}`} className="flex min-w-0 items-center gap-3">
        <Avatar nama={b.nama} />
        <span className="min-w-0"><span className="block truncate text-[15px] font-semibold">{b.nama}</span><span className="block truncate text-[13px] text-mocha-700">{b.ular?.nama ?? "Ular dihapus"} · {info}</span></span>
      </Link>
      {children}
    </div>
  </li>
);

export default async function Page() {
  const d = await ambilDashboard();
  const mode = (await cookies()).get("pbp_adm_mode")?.value === "terang" ? "terang" : "gelap";
  const { menunggu, tahanan, h3, refund } = d.tindakan;
  const jumlah = menunggu.length + tahanan.length + h3.length + refund.length;
  const jam = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Jakarta" }).format(new Date()));
  const sapa = jam < 11 ? "Selamat pagi" : jam < 15 ? "Selamat siang" : jam < 18 ? "Selamat sore" : "Selamat malam";
  const hari = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date());
  const bulan = new Intl.DateTimeFormat("id-ID", { month: "long", timeZone: "Asia/Jakarta" }).format(new Date());
  const { angka } = d;
  const deltaOmzet: Delta | undefined = angka.omzetBulanLalu > 0
    ? (() => { const p = Math.round(((angka.omzetBersih - angka.omzetBulanLalu) / angka.omzetBulanLalu) * 100); return { teks: `${p >= 0 ? "+" : ""}${p}%`, arah: p > 0 ? "naik" : p < 0 ? "turun" : "netral" }; })()
    : angka.omzetBersih > 0 ? { teks: "Baru", arah: "naik" } : undefined;
  const stokTotal = d.stok.ready + d.stok.po + d.stok.dibooking + d.stok.diproses + d.stok.sold;
  const segmen = [
    { label: "Ready", nilai: d.stok.ready, warna: "var(--d-s1)" }, { label: "PO", nilai: d.stok.po, warna: "var(--d-s2)" },
    { label: "Dibooking", nilai: d.stok.dibooking, warna: "var(--d-s3)" }, { label: "Diproses", nilai: d.stok.diproses, warna: "var(--d-s4)" }, { label: "Sold", nilai: d.stok.sold, warna: "var(--d-s5)" },
  ];
  const jalurTotal = d.jalur.order + d.jalur.booking + d.jalur.po;

  return (
    <div className={`${s.root} -mx-5 -mb-[120px] -mt-8 min-h-screen px-5 pb-[120px] pt-8 lg:-mx-10 lg:-mb-12 lg:px-10 lg:pb-12`}>
      {/* Daun HP: di belakang kartu (kartu kaca tembus pandang), bukan di dalamnya. Ular tidak dipakai di HP. */}
      <Hiasan jenis="daun" sisi="kanan" className="lg:!hidden !right-[-30px] !top-[1.5%] !h-[200px] !w-[140px] !text-[var(--d-daun)] !opacity-[.5]" />
      <Hiasan jenis="daun" sisi="kiri" className="lg:!hidden !left-[-34px] !top-[9%] !h-[190px] !w-[132px] !text-[var(--d-daun)] !opacity-[.5]" />
      <Hiasan jenis="daun" sisi="kanan" className="lg:!hidden !right-[-34px] !top-[34%] !h-[190px] !w-[132px] !text-[var(--d-daun)] !opacity-[.5]" />
      <Hiasan jenis="daun" sisi="kiri" className="lg:!hidden !left-[-38px] !top-[58%] !h-[190px] !w-[132px] !text-[var(--d-daun)] !opacity-[.5]" />
      <Hiasan jenis="daun" sisi="kanan" className="lg:!hidden !right-[-34px] !top-[80%] !h-[190px] !w-[132px] !text-[var(--d-daun)] !opacity-[.5]" />
      <div className="mx-auto flex max-w-[1180px] flex-col gap-4 lg:gap-5">
        <header className={`${s.banner} relative isolate overflow-hidden p-6 lg:p-8`}>
          <Hiasan jenis="daun" sisi="kanan" className="!hidden lg:!block !right-24 !top-[-10px] !h-[300px] !w-[208px] !text-[var(--d-daun)] !opacity-[.22]" />
          <Hiasan jenis="ular" className="!hidden lg:!block !bottom-6 !right-8 !h-[110px] !w-[236px] !text-[var(--d-daun)] !opacity-[.24]" />
          <TombolMode awal={mode} className="absolute right-4 top-4 z-10 lg:right-6 lg:top-6" />
          <p className="text-[13px]" style={redup}>{hari}</p>
          <h1 className="mt-2 font-display text-[40px] font-semibold leading-[1.02] lg:text-[56px]">{sapa}.</h1>
          <p className="mt-3 max-w-[440px] text-[15px] lg:text-[16px]" style={{ color: "var(--d-redup)" }}>
            {jumlah > 0 ? <>Ada <b style={{ color: "var(--d-teks)" }}>{jumlah} hal</b> yang perlu tindakan hari ini.</> : <>Semua beres. Tidak ada yang menunggu tindakan.</>} Berikut ringkasan toko Presiden Ball Phyton.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:flex lg:flex-wrap">
            <Link href="/admin/ular/baru" className={`${s.tombolEmas} tombol-tekan col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-pil px-4 text-[14px] lg:col-span-1 lg:px-5 lg:text-[15px] font-semibold`}><Plus size={18} strokeWidth={1.8} aria-hidden /> Tambah ular</Link>
            <Link href="/admin/transaksi" className={`${s.tombolKaca} tombol-tekan inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-pil px-2 text-[13.5px] lg:gap-2 lg:px-5 lg:text-[15px] font-medium`}><ReceiptText size={18} strokeWidth={1.6} aria-hidden /> Lihat transaksi</Link>
            <Link href="/" target="_blank" className={`${s.tombolKaca} tombol-tekan inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-pil px-2 text-[13.5px] lg:gap-2 lg:px-5 lg:text-[15px] font-medium`}><Store size={18} strokeWidth={1.6} aria-hidden /> Lihat toko</Link>
          </div>
        </header>
        {/* HP: ular setengah badan mengintip dari balik kartu, di celah antara hero dan omzet. */}
        <div className="relative -my-2 h-0 lg:hidden" aria-hidden><Hiasan jenis="ular" className="!right-[-26px] !top-[-34px] !h-[70px] !w-[150px] !text-[var(--d-daun)] !opacity-[.6]" /></div>

        <section aria-label="Angka utama" className="grid grid-cols-3 gap-3 lg:grid-cols-4 lg:gap-5">
          <KartuAngka ikon={Worm} label="Ular ready" nilai={String(angka.ularReady)} ket={`dari ${angka.ularTotal} ular`} batang={angka.ularTotal ? angka.ularReady / angka.ularTotal : 0} href="/admin/ular" />
          <KartuAngka ikon={CalendarClock} label="Booking aktif" nilai={String(angka.bookingAktif)} ket={h3.length ? `${h3.length} hampir jatuh tempo` : "masa booking berjalan"} href="/admin/transaksi?tab=booking" />
          <KartuAngka ikon={Wallet} label="Menunggu konfirmasi" nilai={String(angka.menungguKonfirmasi)} ket="bukti bayar" delta={angka.menungguKonfirmasi > 0 ? { teks: "Perlu dicek", arah: "netral" } : undefined} href="/admin/transaksi?tab=menunggu" />
          <KartuAngka ikon={TrendingUp} lebar label="Omzet bersih" nilai={formatRupiah(angka.omzetBersih)} delta={deltaOmzet} spark={d.tren.map((t) => Math.max(t.bersih, 0))} ket={`${bulan} · vs bulan lalu`} href="/admin/transaksi?tab=pembelian&status=semua" />
        </section>

        <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
          <Kartu judul="Perlu tindakan" aksi={{ href: "/admin/transaksi", teks: "Semua transaksi" }} className="lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:[contain:size]">
            {jumlah === 0 ? (
              <div className="flex flex-col items-center gap-2 px-2 py-10 text-center">
                <CheckCircle2 size={34} strokeWidth={1.4} style={{ color: "var(--d-emas)" }} aria-hidden />
                <p className="font-display text-2xl font-semibold">Semua beres</p>
                <p className="text-[14px]" style={redup}>Tidak ada bukti yang menunggu, booking jatuh tempo, atau refund tertunda.</p>
              </div>
            ) : (
              <div className="d-gulir -mr-2 min-h-0 flex-1 overflow-y-auto pr-2">
                {menunggu.length > 0 && <>
                  <Sub ikon={Wallet} teks="Bukti menunggu konfirmasi" n={menunggu.length} />
                  <ul className="flex flex-col gap-3">
                    {menunggu.map((b) => (
                      <li key={b.id} className={`${s.sub} p-4`}>
                        <Link href={`/admin/transaksi/${b.id}`} className="flex items-center justify-between gap-3">
                          <span className="flex min-w-0 items-center gap-3"><Avatar nama={b.nama} /><span className="min-w-0"><span className="block truncate text-[15px] font-semibold">{b.nama}</span><span className="block truncate text-[13px] text-mocha-700">{b.ular?.nama} · {JENIS[b.tipe]}</span></span></span>
                          <span className="tabular shrink-0 text-[14px] font-semibold">{formatRupiah(b.bukti?.nominal ?? b.nominal)}</span>
                        </Link>
                        {b.bukti && <div className="mt-4 border-t border-sand pt-4"><AksiBukti paymentId={b.bukti.paymentId} jenis={b.bukti.jenis} nominal={b.bukti.nominal} path={b.bukti.path} rekening={b.bukti.rekening} ringkas /></div>}
                      </li>
                    ))}
                  </ul>
                </>}
                {tahanan.length > 0 && <>
                  <Sub ikon={Clock} teks="Tahanan hampir habis" n={tahanan.length} />
                  <ul className="flex flex-col gap-3">{tahanan.map((b) => (
                    <Tindakan key={b.id} b={b} info={`sisa ${sisaWaktu(b.batasBayar)}`}><a target="_blank" rel="noreferrer" href={wa(b, "pengingat_bayar", b.dpNominal)} className={tombolKrem}>WA pengingat</a></Tindakan>
                  ))}</ul>
                </>}
                {h3.length > 0 && <>
                  <Sub ikon={CalendarClock} teks="Booking H-3" n={h3.length} />
                  <ul className="flex flex-col gap-3">{h3.map((b) => (
                    <Tindakan key={b.id} b={b} info={`sisa ${b.sisaHari} hari`}><a target="_blank" rel="noreferrer" href={wa(b, "pengingat_h3")} className={tombolKrem}>WA pengingat</a></Tindakan>
                  ))}</ul>
                </>}
                {refund.length > 0 && <>
                  <Sub ikon={RotateCcw} teks="Refund belum ditandai" n={refund.length} />
                  <ul className="flex flex-col gap-3">{refund.map((b) => (
                    <Tindakan key={b.id} b={b} info={formatRupiah(b.dibayar)}><Link href={`/admin/transaksi/${b.id}`} className={tombolKrem}>Buka detail</Link></Tindakan>
                  ))}</ul>
                </>}
              </div>
            )}
          </Kartu>

          <Kartu judul="Omzet bersih" sub="6 bulan terakhir · kotor dikurangi ongkir aktual" aksi={{ href: "/admin/transaksi?tab=pembelian&status=semua", teks: "Lihat transaksi" }} className="lg:col-span-2 lg:col-start-1 lg:row-start-1">
            <GrafikOmzet data={d.tren} />
          </Kartu>

          <Kartu judul="Transaksi terbaru" aksi={{ href: "/admin/transaksi?status=semua", teks: "Lihat semua" }} className="lg:col-span-2 lg:col-start-1 lg:row-start-2">
            {d.terbaru.length === 0 ? <p className="py-6 text-center text-[14px]" style={redup}>Belum ada transaksi.</p> : (
              <>
                <div className="hidden grid-cols-[1.8fr_1.1fr_.6fr_1.2fr_1fr] gap-3 px-3 pb-2 text-[12px] lg:grid" style={redup}><span>Pembeli</span><span>Ular</span><span>Jenis</span><span>Status</span><span className="text-right">Total</span></div>
                <ul className="flex flex-col">
                  {d.terbaru.slice(0, 5).map((b) => (
                    <li key={b.id} className={`${s.baris} rounded-[14px]`}>
                      <Link href={`/admin/transaksi/${b.id}`} className="grid items-center gap-x-3 gap-y-1 px-3 py-3 lg:grid-cols-[1.8fr_1.1fr_.6fr_1.2fr_1fr]">
                        <span className="flex min-w-0 items-center gap-3"><Avatar nama={b.nama} /><span className="min-w-0"><span className="block truncate text-[15px] font-semibold">{b.nama}</span><span className="block text-[12px] lg:hidden" style={redup}>{b.ular?.nama} · {JENIS[b.tipe]}</span><span className="hidden text-[12px] lg:block" style={redup}>{tgl(b.dibuat_pada)}</span></span></span>
                        <span className="hidden truncate text-[14px] lg:block">{b.ular?.nama ?? "Ular dihapus"}</span>
                        <span className="hidden text-[14px] lg:block">{JENIS[b.tipe]}</span>
                        <span className="flex items-center justify-between lg:block"><span className={`${s.chip} ${chipStatus(b.status)}`}>{b.label}</span><span className="tabular text-[14px] font-semibold lg:hidden">{formatRupiah(b.nominal)}</span></span>
                        <span className="tabular hidden text-right text-[14px] font-semibold lg:block">{formatRupiah(b.nominal)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Kartu>

          <Kartu judul="Stok ular" aksi={{ href: "/admin/ular", teks: "Kelola" }} className="lg:col-start-1 lg:row-start-3">
            <Donat total={stokTotal} labelTotal="ular" bagian={segmen} />
          </Kartu>
          <Kartu judul="Jalur penjualan" aksi={{ href: "/admin/transaksi", teks: "Detail" }} className="lg:col-start-2 lg:row-start-3">
            <Donat total={jalurTotal} labelTotal="transaksi" bagian={[
              { label: "Order langsung", nilai: d.jalur.order, warna: "var(--d-s1)" }, { label: "Booking", nilai: d.jalur.booking, warna: "var(--d-s2)" }, { label: "PO", nilai: d.jalur.po, warna: "var(--d-s3)" },
            ]} />
            <p className="mt-5 flex items-center gap-2 text-[13px]" style={redup}><PackageCheck size={15} aria-hidden /> {angka.terjual} ular terjual (Sold)</p>
          </Kartu>
          <Kartu judul="Transaksi per bulan" aksi={{ href: "/admin/transaksi?status=semua", teks: "Lihat semua" }} className="lg:col-span-2 lg:col-start-1 lg:row-start-4">
            <GrafikTransaksi data={d.transaksiBulanan} />
          </Kartu>
          <Kartu judul="Kalender" className="lg:col-start-3 lg:row-span-2 lg:row-start-3 lg:[contain:size]">
            <KalenderBooking peristiwa={d.kalender} sekarang={new Date().getTime()} />
          </Kartu>
        </div>
      </div>
    </div>
  );
}
