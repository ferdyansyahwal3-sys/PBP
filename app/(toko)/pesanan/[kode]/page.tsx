import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { SopSampai } from "@/components/konten/SopSampai";
import { DaftarFotoMakan } from "@/components/transaksi/FotoMakanPembeli";
import { sesiPembeli } from "@/lib/repo/akun";
import { CariKode } from "@/components/transaksi/CariKode";
import { Hitung } from "@/components/transaksi/Hitung";
import { PanelBayar } from "@/components/transaksi/PanelBayar";
import { PilOrder } from "@/components/transaksi/PilOrder";
import { RingkasUlar } from "@/components/transaksi/RingkasUlar";
import { Salin } from "@/components/transaksi/Salin";
import { Timeline } from "@/components/transaksi/Timeline";
import { Baris } from "@/components/transaksi/Kolom";
import Link from "next/link";
import { formatRupiah, linkWA } from "@/lib/format";
import { batasi, ipKlien } from "@/lib/repo/ratelimit";
import { repoTransaksi } from "@/lib/repo/transaksi";
import { repoPengaturan } from "@/lib/repo/pengaturan";

export const metadata: Metadata = { title: "Status pesanan", robots: { index: false } };
type Props = { params: Promise<{ kode: string }>; searchParams: Promise<{ baru?: string }> };

export default async function Lacak({ params, searchParams }: Props) {
  const [{ kode }, { baru }] = await Promise.all([params, searchParams]);
  const kodeBersih = decodeURIComponent(kode);
  const boleh = batasi(`lacak:${await ipKlien()}`, 40, 60);
  const v = boleh ? await repoTransaksi.lacak(kodeBersih, (await sesiPembeli())?.id ?? null) : null;
  if (!v) {
    const wa = (await repoPengaturan.get()).wa;
    return (
      <section className="mx-auto max-w-[1280px] px-5 pb-32 pt-12 lg:px-10 lg:pt-20">
        <KepalaHalaman eyebrow="Lacak pesanan" deskripsi={boleh ? "Cek lagi kodenya, huruf dan angkanya harus sama persis dengan yang kamu terima." : "Terlalu banyak percobaan. Coba lagi sebentar lagi."}>{boleh ? <>Pesanan <em className="text-mocha-500">tidak ditemukan</em></> : "Coba lagi nanti"}</KepalaHalaman>
        <div className="mt-8"><CariKode awal={kodeBersih} /></div>
        <a href={linkWA(wa, "Halo Presiden Ball Phyton, saya kesulitan melacak pesanan.")} className="mt-6 inline-flex items-center gap-2 text-[15px] font-medium"><MessageCircle size={18} strokeWidth={1.6} aria-hidden /> Tanya admin via WA</a>
      </section>
    );
  }
  const b = v.biaya;
  const aktif = v.status === "menunggu_pembayaran" || v.status === "menunggu_konfirmasi";
  // SOP tampil begitu pembeli sudah membayar (bukti masuk atau lebih jauh); tidak untuk pesanan yang batal/kedaluwarsa/retur
  const sudahBayar = ["menunggu_konfirmasi", "dibayar", "dikemas", "dikirim", "selesai"].includes(v.status);
  const estimasi = v.tipe === "po" && v.status !== "batal" && v.status !== "kedaluwarsa" && v.status !== "retur" && v.status !== "dikirim" && v.status !== "selesai" ? v.ular?.po_estimasi : null;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-32 pt-8 lg:px-10 lg:pt-14">
      {baru && (
        <div className="mb-8 rounded-[22px] bg-linen px-5 py-4" role="status">
          <p className="font-display text-2xl font-semibold">Pesanan dibuat</p>
          <p className="mt-1 text-[15px] text-mocha-900">Simpan kode dan link halaman ini. Kamu bisa kembali kapan saja untuk cek status atau mengirim bukti.</p>
        </div>
      )}
      <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">{v.tipe === "booking" ? "Booking" : v.tipe === "po" ? "PO" : "Pesanan"}</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="tabular text-2xl font-semibold tracking-[1px] lg:text-3xl">{v.kode}</h1>
        <Salin teks={v.kode} label="Salin kode" />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-14">
        <div className="flex flex-col gap-6">
          <div>
            <PilOrder status={v.status} label={v.label} besar />
            <p className="mt-4 max-w-[560px] text-base leading-[1.65] text-mocha-700">{v.penjelasan}</p>
          </div>
          {v.alasanTolak && (
            <div className="rounded-[22px] border border-bata bg-[#FBEDE9] px-5 py-4" role="alert">
              <p className="text-sm font-medium text-bata">Bukti sebelumnya ditolak</p>
              <p className="mt-1 text-[15px]">{v.alasanTolak}</p>
            </div>
          )}
          {estimasi && (
            <div className="rounded-[22px] border border-sand bg-putih-hangat p-5">
              <p className="text-[13px] text-mocha-700">Estimasi ular tersedia</p>
              <p className="mt-1 text-xl font-semibold">{estimasi}</p>
            </div>
          )}
          {v.batasBayar && <Hitung sampai={v.batasBayar} judul="Sisa waktu untuk membayar" />}
          {v.bookingBatas && <Hitung sampai={v.bookingBatas} judul={`Sisa masa booking${v.sisaHari !== null ? ` (${v.sisaHari} hari)` : ""}`} />}
          {v.tokenTagihan && (
            <Link href={`/tagihan/${v.tokenTagihan}`} className="tombol-tekan rounded-pil px-8 py-3 text-center text-[15px] font-medium text-krem lg:py-[17px] lg:text-base" style={{ background: "var(--g-tombol)" }}>Bayar pelunasan</Link>
          )}
          {v.adaFotoMakan && (
            <div className="rounded-[22px] border border-sand bg-putih-hangat p-5">
              <h2 className="font-display text-2xl font-semibold">Foto makan</h2>
              {v.fotoMakan.length > 0
                ? <DaftarFotoMakan foto={v.fotoMakan} />
                : <p className="mt-2 text-[15px] text-mocha-700">Foto makan ular ini hanya bisa dilihat dari akun pemilik booking. <Link href={`/masuk?lanjut=/pesanan/${v.kode}`} className="font-medium text-mocha-900 underline underline-offset-4">Masuk</Link></p>}
            </div>
          )}
          {v.ongkirTambahan.length > 0 && (
            <div className="rounded-[22px] border border-sand bg-putih-hangat p-5">
              <h2 className="font-display text-2xl font-semibold">Ongkir tambahan</h2>
              <ul className="mt-3 flex flex-col gap-4">
                {v.ongkirTambahan.map((t, i) => (
                  <li key={i} className="text-[15px]">
                    <div className="flex items-baseline justify-between gap-3"><span>{t.catatan}</span><b className="tabular">{formatRupiah(t.nominal)}</b></div>
                    <p className="text-[13px] text-mocha-700">{t.status === "acc" ? "Lunas" : t.status === "menunggu_konfirmasi" ? "Bukti masuk, menunggu konfirmasi admin" : "Belum dibayar"}</p>
                    {t.alasanTolak && <p className="text-sm text-bata">Bukti ditolak: {t.alasanTolak}</p>}
                    {t.token && <Link href={`/ongkir/${t.token}`} className="tombol-tekan mt-2 inline-flex rounded-pil border border-mocha-900 px-5 py-2.5 text-[15px] font-medium">Bayar ongkir tambahan</Link>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {v.noResi && (
            <div className="rounded-[22px] border border-sand bg-putih-hangat p-5">
              <p className="text-[13px] text-mocha-700">Pengiriman {v.kurir}</p>
              <p className="tabular mt-1 text-xl font-semibold tracking-[1px]">{v.noResi}</p>
              <div className="mt-3"><Salin teks={v.noResi} label="Salin resi" /></div>
            </div>
          )}
          {v.bolehUpload && v.nominalUpload !== null && <div className="lg:hidden"><PanelBayar kode={v.kode} nominal={v.nominalUpload} rekening={v.rekening} wa={v.wa} judul={v.bolehUpload === "dp" ? "Bayar DP" : "Bayar sekarang"} /></div>}
          {sudahBayar && <SopSampai />}
          <RingkasUlar ular={v.ular} />
          <div className="rounded-[22px] border border-sand bg-putih-hangat p-5">
            <h2 className="font-display text-2xl font-semibold">Biaya</h2>
            <div className="mt-2 divide-y divide-sand">
              <Baris label="Harga ular" nilai={formatRupiah(b.harga + b.diskon)} />
              {b.diskon > 0 && <Baris label={`Diskon ${b.kodeDiskon ?? ""}`} nilai={`−${formatRupiah(b.diskon)}`} />}
              <Baris label={v.tipe === "order" ? "Ongkir" : "Ongkir (estimasi)"} nilai={formatRupiah(b.ongkir)} />
              {b.dp !== null && <Baris label="DP" nilai={formatRupiah(b.dp)} />}
              {b.biayaMakan !== null && b.biayaMakan > 0 && <Baris label="Biaya makan" nilai={formatRupiah(b.biayaMakan)} />}
              <Baris label="Sudah dibayar" nilai={formatRupiah(b.dibayar)} />
              <Baris label="Sisa" nilai={formatRupiah(b.sisa)} tebal />
            </div>
          </div>
          <div className="rounded-[22px] border border-sand bg-putih-hangat p-5 text-[15px]">
            <p className="text-[13px] text-mocha-700">Dikirim ke</p>
            <p className="mt-1">{v.nama} · {v.hpSamar}</p>
            <p className="text-mocha-700">{v.kota}{v.provinsi ? `, ${v.provinsi}` : ""}</p>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {v.bolehUpload && v.nominalUpload !== null && <div className="hidden lg:block"><PanelBayar kode={v.kode} nominal={v.nominalUpload} rekening={v.rekening} wa={v.wa} judul={v.bolehUpload === "dp" ? "Bayar DP" : "Bayar sekarang"} /></div>}
          <div className="rounded-[22px] border border-sand bg-putih-hangat p-5">
            <h2 className="font-display text-2xl font-semibold">Riwayat</h2>
            <div className="mt-4"><Timeline events={v.events} /></div>
          </div>
          <a href={linkWA(v.wa, `Halo Presiden Ball Phyton, saya mau tanya soal pesanan ${v.kode}.`)} className="tombol-tekan flex items-center justify-center gap-2 rounded-pil border border-sand bg-putih-hangat px-6 py-[15px] text-[15px] font-medium">
            <MessageCircle size={18} strokeWidth={1.6} aria-hidden /> Chat WA tentang pesanan ini
          </a>
          {aktif && <p className="text-[13px] text-mocha-700">Untuk membatalkan pesanan, hubungi admin lewat WA.</p>}
        </div>
      </div>
    </section>
  );
}
