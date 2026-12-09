import type { Metadata } from "next";
import { CalendarPlus, LogIn, ShoppingBag, Users } from "lucide-react";
import Link from "next/link";
import { KepalaHalaman } from "@/components/admin/KepalaHalaman";
import { Angka } from "@/components/admin/keuangan/Bagian";
import { WaktuRelatif } from "@/components/admin/akun/WaktuRelatif";
import { requireAdmin } from "@/lib/auth";
import { formatWaktu } from "@/lib/format";
import { cariAkun, jadiUrut, ringkasAkun, urutkanAkun, URUT_AKUN } from "@/lib/hitung/akun-admin";
import { repoAkunAdmin } from "@/lib/repo/akun-admin";
import "@/components/admin/keuangan/keuangan.css";

export const metadata: Metadata = { title: "Akun pembeli" };
export const dynamic = "force-dynamic";

const KOLOM = "lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1.3fr)_minmax(0,1.3fr)_72px]";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; urut?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const urut = jadiUrut(sp.urut);
  const q = (sp.q ?? "").slice(0, 80);
  const semua = await repoAkunAdmin.daftar();
  const sekarang = new Date().getTime();
  const ringkas = ringkasAkun(semua, sekarang);
  const baris = urutkanAkun(cariAkun(semua, q), urut);
  const ke = (u: string) => `/admin/akun?${new URLSearchParams({ ...(q ? { q } : {}), urut: u })}`;

  return (
    <div className="mx-auto max-w-[1100px]">
      <KepalaHalaman>
        <h1 className="font-display text-[40px] font-semibold leading-none lg:text-[48px]">Akun pembeli</h1>
        <p className="mt-3 text-[15px]" style={{ color: "var(--d-redup)" }}>Siapa saja yang sudah daftar di toko. Password tidak pernah ditampilkan.</p>
      </KepalaHalaman>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        <Angka label="Total akun" nilai={String(ringkas.total)} ikon={<Users aria-hidden />} />
        <Angka label="Daftar 7 hari terakhir" nilai={String(ringkas.mingguIni)} ikon={<CalendarPlus aria-hidden />} />
        <Angka label="Pernah masuk 30 hari" nilai={String(ringkas.aktif30Hari)} ikon={<LogIn aria-hidden />} />
        <Angka label="Sudah punya pesanan" nilai={String(ringkas.punyaPesanan)} ikon={<ShoppingBag aria-hidden />} />
      </div>

      <form action="/admin/akun" className="mt-5 flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <input type="hidden" name="urut" value={urut} />
        <div className="relative lg:w-[380px]">
          <input name="q" defaultValue={q} maxLength={80} placeholder="Cari nama, email, atau nomor HP" aria-label="Cari akun" className="h-11 w-full rounded-pil border border-sand bg-putih-hangat !pl-4 !pr-24 text-[14px]" />
          <button className="d-tombolEmas tombol-tekan absolute right-1 top-1 h-9 rounded-pil px-4 text-[13.5px] font-semibold">Cari</button>
        </div>
        <nav aria-label="Urutkan" className="noscroll -mx-1 flex gap-1.5 overflow-x-auto px-1">
          {URUT_AKUN.map((u) => (
            <Link key={u.id} href={ke(u.id)} aria-current={urut === u.id ? "true" : undefined} className={`flex h-9 shrink-0 items-center rounded-pil px-3.5 text-[13px] ${urut === u.id ? "d-tombolEmas font-semibold" : "d-tombolSub"}`}>{u.label}</Link>
          ))}
        </nav>
      </form>

      <p className="mt-4 text-[13px]" style={{ color: "var(--d-redup)" }} aria-live="polite">
        {q ? `${baris.length} dari ${semua.length} akun cocok dengan “${q}”` : `${semua.length} akun`}
        {q && <> · <Link href={`/admin/akun?urut=${urut}`} className="underline">Hapus pencarian</Link></>}
      </p>

      {baris.length === 0 ? (
        <p className="d-kaca mt-3 p-8 text-center" style={{ color: "var(--d-redup)" }}>{semua.length === 0 ? "Belum ada yang daftar akun." : "Tidak ada akun yang cocok."}</p>
      ) : (
        <section className="d-kaca mt-3 overflow-hidden p-2 lg:p-3" aria-label="Daftar akun">
          <div className={`hidden gap-4 px-4 py-2.5 text-[12px] font-semibold uppercase tracking-wide lg:grid ${KOLOM}`} style={{ color: "var(--d-redup)" }} aria-hidden>
            <span>Akun</span><span>Kontak</span><span>Daftar</span><span>Terakhir masuk</span><span className="text-right">Pesanan</span>
          </div>
          <ul tabIndex={baris.length > 5 ? 0 : undefined} aria-label="Daftar akun, bisa digulir" className="d-gulir flex max-h-[calc(5*136px+4*6px)] flex-col gap-1.5 overflow-y-auto overscroll-contain rounded-[16px] lg:max-h-[calc(5*76px+4*6px)]">
            {baris.map((a) => (
              <li key={a.id}>
                <Link href={`/admin/akun/${a.id}`} className={`d-baris tombol-tekan grid h-[136px] content-center gap-x-4 gap-y-1 overflow-hidden rounded-[16px] px-4 text-[14px] lg:h-[76px] lg:items-center ${KOLOM}`}>
                  <span className="flex min-w-0 items-start justify-between gap-3 lg:block">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{a.nama || "Tanpa nama"}</span>
                      <span className="block truncate text-[13px]" style={{ color: "var(--d-redup)" }}>{a.email}</span>
                    </span>
                    <span className="shrink-0 lg:hidden"><span className="d-chip d-netral">{a.jumlahPesanan} pesanan</span></span>
                  </span>
                  <span className="min-w-0 truncate text-[13px] lg:text-[14px]">{a.hp || <span style={{ color: "var(--d-redup)" }}>Belum ada nomor</span>}</span>
                  <span className="text-[13px] lg:text-[14px]"><span className="lg:hidden" style={{ color: "var(--d-redup)" }}>Daftar </span><time dateTime={a.dibuat_pada}>{formatWaktu(a.dibuat_pada).replace(/, .*/, "")}</time><span className="ml-1.5 text-[12px]" style={{ color: "var(--d-redup)" }}>{a.lewat === "google" ? "· Google" : "· Email"}</span></span>
                  <span className="text-[13px] lg:text-[14px]"><span className="lg:hidden" style={{ color: "var(--d-redup)" }}>Terakhir masuk </span>{a.masuk_terakhir ? <WaktuRelatif iso={a.masuk_terakhir} sekarang={sekarang} /> : <span style={{ color: "var(--d-redup)" }}>Belum pernah</span>}</span>
                  <span className="hidden text-right font-semibold tabular-nums lg:block">{a.jumlahPesanan}</span>
                </Link>
              </li>
            ))}
          </ul>
          {baris.length > 5 && <p className="px-4 pb-1 pt-2.5 text-center text-[12.5px]" style={{ color: "var(--d-redup)" }}>Menampilkan 5 akun, gulir ke bawah untuk melihat {baris.length - 5} lainnya.</p>}
        </section>
      )}
    </div>
  );
}
