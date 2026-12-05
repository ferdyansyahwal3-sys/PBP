import { ChevronRight, LogOut } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FormProfil } from "@/components/akun/FormProfil";
import { LatarAkun } from "@/components/akun/LatarAkun";
import { TombolPasang } from "@/components/akun/PopupPasang";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { PilOrder } from "@/components/transaksi/PilOrder";
import { formatRupiah } from "@/lib/format";
import type { StatusOrder } from "@/lib/hitung/types";
import { repoAkun, sesiPembeli } from "@/lib/repo/akun";
import { jadiProfil } from "@/lib/repo/akun-types";
import { repoPengaturan } from "@/lib/repo/pengaturan";
import { keluarAksi } from "./aksi";

export const metadata: Metadata = { title: "Akun saya", robots: { index: false } };

const TIPE: Record<string, string> = { order: "Order", booking: "Booking", po: "PO" };
const tanggal = (iso: string) => new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

export default async function Akun() {
  const s = await sesiPembeli();
  if (!s) redirect("/masuk?lanjut=/akun");
  const [profil, pesanan, regions] = await Promise.all([repoAkun.profil(s.id), repoAkun.pesanan(s.id), repoPengaturan.regions()]);
  const awal = profil ?? jadiProfil({ nama: s.nama, email: s.email });
  return (
    <LatarAkun jenis="akun">
      <section className="mx-auto max-w-[1080px] px-5 pb-36 pt-8 lg:px-10 lg:pt-14">
        <KepalaHalaman eyebrow="Akun saya" deskripsi={s.email}>Halo, <em className="text-mocha-500">{(awal.nama || s.nama).split(" ")[0] || "kamu"}</em></KepalaHalaman>
        <div className="mt-6 flex flex-wrap gap-3">
          <TombolPasang />
          <form action={keluarAksi}>
            <button type="submit" className="tombol-tekan inline-flex items-center gap-2 rounded-pil border border-sand bg-putih-hangat px-6 py-3 text-[15px]"><LogOut size={18} strokeWidth={1.6} aria-hidden /> Keluar</button>
          </form>
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <section aria-labelledby="judul-pesanan">
            <h2 id="judul-pesanan" className="font-display text-[28px] font-semibold">Pesananku</h2>
            {pesanan.length === 0 ? (
              <div className="mt-4 rounded-[22px] border border-sand bg-putih-hangat p-5">
                <p className="text-[15px] text-mocha-700">Belum ada pesanan di akun ini.</p>
                <Link href="/katalog" className="tombol-tekan mt-4 inline-block rounded-pil px-6 py-3 text-[15px] font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Lihat katalog</Link>
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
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
            )}
          </section>
          <section aria-labelledby="judul-data">
            <h2 id="judul-data" className="font-display text-[28px] font-semibold">Data dan alamat</h2>
            <p className="mt-1 text-[14px] text-mocha-700">Dipakai mengisi form order berikutnya.</p>
            <div className="mt-4"><FormProfil awal={awal} provinsi={regions.map((r) => r.provinsi)} /></div>
          </section>
        </div>
      </section>
    </LatarAkun>
  );
}
