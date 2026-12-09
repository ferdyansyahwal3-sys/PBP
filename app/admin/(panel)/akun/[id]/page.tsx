import type { Metadata } from "next";
import { ArrowLeft, Mail, Phone } from "lucide-react";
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
  const a = await repoAkunAdmin.satu(id);
  if (!a) notFound();
  const pesanan = await repoAkunAdmin.pesanan(id);
  const sekarang = new Date().getTime();
  const nilai = pesanan.reduce((s, p) => s + p.total, 0);
  return (
    <div className="mx-auto max-w-[900px]">
      <Link href="/admin/akun" className="d-tombolSub tombol-tekan mb-3 inline-flex h-10 items-center gap-2 rounded-pil px-4 text-[13.5px]"><ArrowLeft size={16} aria-hidden /> Semua akun</Link>
      <KepalaHalaman>
        <h1 className="font-display text-[34px] font-semibold leading-tight lg:text-[44px]">{a.nama || "Tanpa nama"}</h1>
        <p className="mt-2 break-all text-[15px]" style={{ color: "var(--d-redup)" }}>{a.email}</p>
      </KepalaHalaman>

      <section className="d-kaca mt-4 grid gap-4 p-5 sm:grid-cols-2 lg:p-6">
        <Info label="Email"><span className="inline-flex items-center gap-2 break-all"><Mail size={15} aria-hidden className="shrink-0" />{a.email}</span></Info>
        <Info label="Nomor HP">{nomorWA(a.hp) ? <a href={linkWA(nomorWA(a.hp), "Halo, saya dari Presiden Ball Phyton.")} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 underline"><Phone size={15} aria-hidden />{a.hp}</a> : a.hp ? <span>{a.hp}</span> : <span style={{ color: "var(--d-redup)" }}>Belum ada nomor</span>}</Info>
        <Info label="Tanggal daftar">{formatWaktu(a.dibuat_pada)} · {a.lewat === "google" ? "lewat Google" : "lewat email"}</Info>
        <Info label="Terakhir masuk">{a.masuk_terakhir ? <><WaktuRelatif iso={a.masuk_terakhir} sekarang={sekarang} /> <span className="text-[12.5px]" style={{ color: "var(--d-redup)" }}>({formatWaktu(a.masuk_terakhir)})</span></> : <span style={{ color: "var(--d-redup)" }}>Belum pernah</span>}</Info>
      </section>

      <section className="d-kaca mt-4 p-5 lg:p-6" aria-label="Pesanan akun ini">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-[26px] font-semibold">Pesanan</h2>
          <p className="text-[13px]" style={{ color: "var(--d-redup)" }}>{pesanan.length} pesanan · nilai {formatRupiah(nilai)}</p>
        </div>
        {pesanan.length === 0 ? (
          <p className="mt-4 text-[14px]" style={{ color: "var(--d-redup)" }}>Akun ini belum punya pesanan.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-2">
            {pesanan.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/transaksi/${p.id}`} className="d-sub tombol-tekan flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{p.namaUlar}</span>
                    <span className="block text-[12.5px]" style={{ color: "var(--d-redup)" }}>{p.kode} · {TIPE[p.tipe] ?? p.tipe} · {formatWaktu(p.dibuat_pada).replace(/, .*/, "")}</span>
                  </span>
                  <span className="flex items-center gap-3"><PilOrder status={p.status as StatusOrder} label={p.label} /><span className="font-semibold tabular-nums">{formatRupiah(p.total)}</span></span>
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
