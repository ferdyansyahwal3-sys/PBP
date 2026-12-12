import type { Metadata } from "next";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KepalaHalaman } from "@/components/admin/KepalaHalaman";
import { WaktuRelatif } from "@/components/admin/akun/WaktuRelatif";
import { nomorWA } from "@/lib/hitung/akun-admin";
import { requireAdmin } from "@/lib/auth";
import { formatRupiah, formatWaktu, linkWA } from "@/lib/format";
import { repoAkunAdmin } from "@/lib/repo/akun-admin";
import { PilOrder } from "@/components/transaksi/PilOrder";
import type { StatusOrder } from "@/lib/hitung/types";

export const metadata: Metadata = { title: "Detail akun" };
export const dynamic = "force-dynamic";
const TIPE: Record<string, string> = { order: "Order", booking: "Booking", po: "PO" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [a, pesanan] = await Promise.all([repoAkunAdmin.satu(id), repoAkunAdmin.pesanan(id)]);
  if (!a) notFound();
  const sekarang = new Date().getTime();
  /** belanja = pesanan yang sudah lunas dan tidak batal/retur */
  const lunas = pesanan.filter((p) => p.lunas && p.status !== "batal" && p.status !== "kedaluwarsa" && p.status !== "retur");
  const belanja = lunas.reduce((s, p) => s + p.total, 0);
  return (
    <div className="mx-auto max-w-[900px]">
      <Link href="/admin/akun" className="d-tombolSub tombol-tekan mb-3 inline-flex h-10 items-center gap-2 rounded-pil px-4 text-[13.5px]"><ArrowLeft size={16} aria-hidden /> Semua akun</Link>
      <KepalaHalaman>
        <h1 className="font-display text-[34px] font-semibold leading-tight lg:text-[44px]">{a.nama || "Tanpa nama"}</h1>
        <p className="mt-2 break-all text-[15px]" style={{ color: "var(--d-redup)" }}>{a.email}</p>
      </KepalaHalaman>

      <section className="d-kaca mt-4 grid gap-4 p-5 sm:grid-cols-2 lg:p-6">
        <Info label="Email"><span className="inline-flex items-center gap-2 break-all"><Mail size={15} aria-hidden className="shrink-0" />{a.email}</span></Info>
        <Info label="Nomor HP">{nomorWA(a.hp) ? <a href={linkWA(nomorWA(a.hp), "Halo, saya dari Presiden Ball Python.")} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 underline"><Phone size={15} aria-hidden />{a.hp}</a> : a.hp ? <span>{a.hp}</span> : <span style={{ color: "var(--d-redup)" }}>Belum ada nomor</span>}</Info>
        <div className="sm:col-span-2"><Info label="Alamat">{a.alamat ? <span className="inline-flex items-start gap-2"><MapPin size={15} aria-hidden className="mt-1 shrink-0" /><span className="[overflow-wrap:anywhere]">{a.alamat}</span></span> : <span style={{ color: "var(--d-redup)" }}>Belum diisi</span>}</Info></div>
        <Info label="Tanggal daftar">{formatWaktu(a.dibuat_pada)} · {a.lewat === "google" ? "lewat Google" : "lewat email"}</Info>
        <Info label="Terakhir masuk">{a.masuk_terakhir ? <><WaktuRelatif iso={a.masuk_terakhir} sekarang={sekarang} /> <span className="text-[12.5px]" style={{ color: "var(--d-redup)" }}>({formatWaktu(a.masuk_terakhir)})</span></> : <span style={{ color: "var(--d-redup)" }}>Belum pernah</span>}</Info>
      </section>

      <section className="d-kaca mt-4 p-5 lg:p-6" aria-label="Riwayat pembelian">
        <h2 className="font-display text-[26px] font-semibold">Riwayat pembelian</h2>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          <Ringkas label="Pesanan" nilai={String(pesanan.length)} />
          <Ringkas label="Sudah lunas" nilai={String(lunas.length)} />
          <Ringkas label="Total belanja" nilai={formatRupiah(belanja)} />
        </dl>
        {pesanan.length === 0 ? (
          <p className="mt-4 text-[14px]" style={{ color: "var(--d-redup)" }}>Akun ini belum pernah memesan.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-2">
            {pesanan.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/transaksi/${p.id}`} className="d-sub tombol-tekan flex flex-col gap-2.5 px-4 py-3">
                  <span className="min-w-0">
                    <span className="block font-semibold [overflow-wrap:anywhere]">{p.namaUlar}</span>
                    <span className="block text-[12.5px]" style={{ color: "var(--d-redup)" }}>{p.kode} · {TIPE[p.tipe] ?? p.tipe} · {formatWaktu(p.dibuat_pada).replace(/, .*/, "")}</span>
                  </span>
                  <span className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-2">
                    <PilOrder status={p.status as StatusOrder} label={p.label} />
                    <span className="shrink-0 font-semibold tabular-nums">{formatRupiah(p.total)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><p className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: "var(--d-redup)" }}>{label}</p><p className="mt-1 text-[15px]">{children}</p></div>;
}

function Ringkas({ label, nilai }: { label: string; nilai: string }) {
  return <div className="d-sub min-w-0 px-2 py-2.5"><dt className="text-[11.5px]" style={{ color: "var(--d-redup)" }}>{label}</dt><dd className="mt-0.5 text-[15px] font-semibold [overflow-wrap:anywhere] sm:text-[17px]">{nilai}</dd></div>;
}
