import { ChevronRight, LogOut, HelpCircle, Leaf, MapPin, MessageCircle, PackageSearch, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { KabarUlar } from "@/components/akun/KabarUlar";
import { FormProfil } from "@/components/akun/FormProfil";
import { LatarAkun } from "@/components/akun/LatarAkun";
import { TombolPasang } from "@/components/akun/PopupPasang";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { PilOrder } from "@/components/transaksi/PilOrder";
import { formatRupiah, linkWA } from "@/lib/format";
import type { StatusOrder } from "@/lib/hitung/types";
import { repoAkun, sesiPembeli } from "@/lib/repo/akun";
import { jadiProfil } from "@/lib/repo/akun-types";
import { repoPengaturan } from "@/lib/repo/pengaturan";
import { kunciPush } from "@/lib/push";
import { repoNotif } from "@/lib/repo/notif";
import { keluarAksi } from "./aksi";

export const metadata: Metadata = { title: "Akun saya", robots: { index: false } };

const TIPE: Record<string, string> = { order: "Order", booking: "Booking", po: "PO" };
const tanggal = (iso: string) => new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

export default async function Akun() {
  const s = await sesiPembeli();
  if (!s) redirect("/masuk?lanjut=/akun");
  const [profil, pesanan, regions, pengaturan, emailKabar] = await Promise.all([repoAkun.profil(s.id), repoAkun.pesanan(s.id), repoPengaturan.regions(), repoPengaturan.get(), repoNotif.emailAktif(s.id).catch(() => true)]);
  const awal = profil ?? jadiProfil({ nama: s.nama, email: s.email });
  const nama = awal.nama || s.nama;
  const SELESAI = ["selesai", "batal", "kedaluwarsa", "retur"];
  const berjalan = pesanan.filter((p) => !SELESAI.includes(p.status)).length;
  const alamatLengkap = Boolean(awal.hp && awal.provinsi && awal.kota && awal.jalan);
  const statistik = [["Pesanan", pesanan.length], ["Berjalan", berjalan], ["Selesai", pesanan.filter((p) => p.status === "selesai").length]] as const;
  const pintasan = [
    { href: "/pesanan", label: "Lacak pesanan", Ikon: PackageSearch },
    { href: "/katalog", label: "Lihat katalog", Ikon: Store },
    { href: linkWA(pengaturan.wa, "Halo Presiden Ball Phyton, saya mau tanya."), label: "Chat admin", Ikon: MessageCircle },
  ];
  return (
    <LatarAkun jenis="akun">
      <section className="mx-auto max-w-[1080px] px-5 pb-36 pt-8 lg:px-10 lg:pt-14">
        <KepalaHalaman eyebrow="Akun saya" deskripsi={s.email}>Halo, <em className="text-mocha-500">{nama.split(" ")[0] || "kamu"}</em></KepalaHalaman>
        <div className="mx-auto mt-8 flex max-w-[640px] flex-col gap-5 rounded-[28px] border border-sand bg-putih-hangat p-5 lg:mx-0 lg:max-w-none lg:flex-row lg:items-center lg:gap-8 lg:p-6">
          <div className="flex items-center gap-4">
            <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full font-display text-3xl font-semibold text-krem" style={{ background: "var(--g-tombol)" }}>{(nama.trim()[0] || "?").toUpperCase()}</span>
            <div className="min-w-0"><p className="truncate font-display text-2xl font-semibold">{nama}</p><p className="truncate text-[14px] text-mocha-700">{s.email}</p></div>
          </div>
          <dl className="grid flex-1 grid-cols-3 gap-2 text-center lg:max-w-[360px]">
            {statistik.map(([label, n]) => (
              <div key={label} className="rounded-[18px] bg-linen px-2 py-3"><dd className="tabular font-display text-2xl font-semibold">{n}</dd><dt className="text-[12px] text-mocha-700">{label}</dt></div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-3 lg:ml-auto">
            <TombolPasang />
            <form action={keluarAksi}>
              <button type="submit" className="tombol-tekan inline-flex items-center gap-2 rounded-pil border border-sand bg-putih-hangat px-6 py-3 text-[15px]"><LogOut size={18} strokeWidth={1.6} aria-hidden /> Keluar</button>
            </form>
          </div>
        </div>
        {!alamatLengkap && (
          <a href="#judul-data" className="tombol-tekan mx-auto mt-4 flex max-w-[640px] items-center gap-3 rounded-[22px] bg-linen px-5 py-4 text-[15px] lg:mx-0 lg:max-w-none">
            <MapPin size={20} strokeWidth={1.6} aria-hidden className="shrink-0" />
            <span className="flex-1"><b className="font-semibold">Lengkapi alamat.</b> Order berikutnya jadi sekali ketuk, formnya terisi otomatis.</span>
            <ChevronRight size={18} strokeWidth={1.6} aria-hidden className="shrink-0" />
          </a>
        )}
        <nav aria-label="Pintasan" className="mx-auto mt-4 grid max-w-[640px] grid-cols-3 gap-3 lg:mx-0 lg:max-w-none lg:flex lg:flex-wrap">
          {pintasan.map(({ href, label, Ikon }) => (
            <Link key={label} href={href} className="tombol-tekan flex flex-col items-center gap-2 rounded-[22px] border border-sand bg-putih-hangat px-2 py-4 text-center text-[13px] font-medium lg:flex-row lg:gap-3 lg:px-6 lg:text-[15px]"><Ikon size={20} strokeWidth={1.6} aria-hidden />{label}</Link>
          ))}
        </nav>
        <div className="mx-auto mt-4 max-w-[640px] lg:mx-0 lg:max-w-none"><KabarUlar aktif={emailKabar} kunci={kunciPush()} /></div>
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
            {/* Khusus laptop: mengisi kolom kiri yang kosong di bawah daftar pesanan, tetap menempel saat form kanan digulir */}
            <div className="mt-8 hidden flex-col gap-4 lg:sticky lg:top-24 lg:flex">
              <div className="rounded-[22px] border border-sand bg-putih-hangat p-5">
                <h3 className="flex items-center gap-2 font-display text-xl font-semibold"><MapPin size={18} strokeWidth={1.6} aria-hidden /> Alamat tersimpan</h3>
                {alamatLengkap ? (
                  <p className="mt-2 text-[15px] leading-[1.6] text-mocha-900">{awal.nama} · {awal.hp}<br />{awal.jalan}{awal.rt ? `, RT ${awal.rt}` : ""}{awal.rw ? `/${awal.rw}` : ""}<br />{[awal.kelurahan, awal.kecamatan, awal.kota, awal.provinsi, awal.kode_pos].filter(Boolean).join(", ")}</p>
                ) : (
                  <p className="mt-2 text-[15px] leading-[1.6] text-mocha-700">Belum lengkap. Isi form di sebelah kanan, order berikutnya jadi sekali ketuk.</p>
                )}
              </div>
              <div className="rounded-[22px] border border-sand bg-putih-hangat p-5">
                <h3 className="flex items-center gap-2 font-display text-xl font-semibold"><HelpCircle size={18} strokeWidth={1.6} aria-hidden /> Perlu bantuan?</h3>
                <ul className="mt-3 flex flex-col gap-2 text-[15px]">
                  <li><Link href="/faq#booking" className="inline-flex items-center gap-2 font-medium underline-offset-2 hover:underline"><ChevronRight size={16} strokeWidth={1.6} aria-hidden /> Cara booking dan DP</Link></li>
                  <li><Link href="/faq" className="inline-flex items-center gap-2 font-medium underline-offset-2 hover:underline"><ChevronRight size={16} strokeWidth={1.6} aria-hidden /> Pertanyaan umum</Link></li>
                  <li><Link href="/perawatan" className="inline-flex items-center gap-2 font-medium underline-offset-2 hover:underline"><Leaf size={16} strokeWidth={1.6} aria-hidden /> Panduan merawat ular</Link></li>
                </ul>
              </div>
            </div>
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
