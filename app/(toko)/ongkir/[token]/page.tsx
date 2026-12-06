import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { Baris } from "@/components/transaksi/Kolom";
import { PanelBayar } from "@/components/transaksi/PanelBayar";
import { RingkasUlar } from "@/components/transaksi/RingkasUlar";
import { formatRupiah, linkWA } from "@/lib/format";
import { batasi, ipKlien } from "@/lib/repo/ratelimit";
import { repoTransaksi } from "@/lib/repo/transaksi";

export const metadata: Metadata = { title: "Ongkir tambahan", robots: { index: false } };

/** Halaman bayar ongkir tambahan (Revisi 1 S3): link dari admin, bukti diunggah sendiri. */
export default async function OngkirTambahan({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const boleh = batasi(`ongkir:${await ipKlien()}`, 40, 60);
  const h = boleh ? await repoTransaksi.tambahanView(token) : null;
  if (!h || !h.ok) {
    const wa = h && !h.ok ? h.wa : "6282241834495";
    return (
      <section className="mx-auto max-w-[1280px] px-5 pb-20 pt-12 lg:px-10 lg:pt-20">
        <KepalaHalaman eyebrow="Ongkir tambahan" deskripsi={boleh ? "Link ini tidak berlaku lagi. Bisa jadi sudah dibatalkan atau salah ketik. Hubungi admin untuk link terbaru." : "Terlalu banyak percobaan. Coba lagi sebentar lagi."}>Link tidak <em className="text-mocha-500">berlaku</em></KepalaHalaman>
        <div className="mt-8"><a href={linkWA(wa, "Halo Presiden Ball Phyton, link ongkir tambahan saya tidak berlaku. Boleh minta yang baru?")} className="tombol-tekan inline-flex items-center gap-2 rounded-pil px-8 py-[15px] text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}><MessageCircle size={18} strokeWidth={1.6} aria-hidden /> Hubungi admin via WA</a></div>
      </section>
    );
  }
  const t = h.data;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-20 pt-8 lg:px-10 lg:pt-14">
      <KepalaHalaman eyebrow={`Pesanan ${t.kode}`}>Ongkir <em className="text-mocha-500">tambahan</em></KepalaHalaman>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-14">
        <div className="flex flex-col gap-6">
          <RingkasUlar ular={t.ular} />
          <div className="rounded-[22px] border border-sand bg-putih-hangat p-5">
            <h2 className="font-display text-2xl font-semibold">Rincian</h2>
            <div className="mt-2 divide-y divide-sand">
              <Baris label="Keterangan" nilai={t.catatan} />
              <div className="flex items-baseline justify-between gap-4 pt-3"><span className="text-mocha-700">Ongkir tambahan</span><span className="tabular text-[28px] font-semibold">{formatRupiah(t.nominal)}</span></div>
            </div>
            <p className="mt-3 text-[13px] text-mocha-700">Dibayar terpisah dari pesananmu. Total pesanan tidak berubah.</p>
          </div>
        </div>
        <div className="flex flex-col gap-6">
          {t.status === "acc" ? (
            <div className="rounded-[22px] border border-sand bg-putih-hangat p-6" role="status">
              <p className="font-display text-2xl font-semibold">Sudah lunas</p>
              <p className="mt-2 text-[15px] text-mocha-700">Ongkir tambahan ini sudah dikonfirmasi admin. Terima kasih!</p>
              <Link href={`/pesanan/${t.kode}`} className="mt-4 inline-block text-[15px] font-medium">Lihat status pesanan →</Link>
            </div>
          ) : t.status === "menunggu_konfirmasi" ? (
            <div className="rounded-[22px] border border-sand bg-putih-hangat p-6" role="status">
              <p className="font-display text-2xl font-semibold">Menunggu konfirmasi</p>
              <p className="mt-2 text-[15px] text-mocha-700">Bukti pembayaranmu sudah masuk dan sedang dicek admin.</p>
              <Link href={`/pesanan/${t.kode}`} className="mt-4 inline-block text-[15px] font-medium">Lihat status pesanan →</Link>
            </div>
          ) : (
            <>
              {t.alasanTolak && <div className="rounded-[22px] border border-bata bg-[#FBEDE9] px-5 py-4" role="alert"><p className="text-sm font-medium text-bata">Bukti sebelumnya ditolak</p><p className="mt-1 text-[15px]">{t.alasanTolak}</p></div>}
              <PanelBayar tambahan={token} nominal={t.nominal} rekening={t.rekening} wa={t.wa} judul="Bayar ongkir tambahan" tombol="Kirim bukti" />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
