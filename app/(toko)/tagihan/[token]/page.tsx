import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { Baris } from "@/components/transaksi/Kolom";
import { PanelBayar } from "@/components/transaksi/PanelBayar";
import { RingkasUlar } from "@/components/transaksi/RingkasUlar";
import { Hitung } from "@/components/transaksi/Hitung";
import { formatRupiah, linkWA } from "@/lib/format";
import { batasi, ipKlien } from "@/lib/repo/ratelimit";
import { repoTransaksi } from "@/lib/repo/transaksi";

export const metadata: Metadata = { title: "Tagihan pelunasan", robots: { index: false } };

export default async function Tagihan({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const boleh = batasi(`tagihan:${await ipKlien()}`, 40, 60);
  const h = boleh ? await repoTransaksi.tagihan(token) : null;
  if (!h || !h.ok) {
    const alasan = h && !h.ok ? h.alasan : "tidak_ditemukan";
    const kode = h && !h.ok ? h.kode : undefined;
    const wa = h && !h.ok ? h.wa : "6282241834495";
    const teks = alasan === "lunas" ? "Pesanan ini sudah lunas. Terima kasih!" : "Link tagihan ini tidak berlaku lagi. Bisa jadi sudah dibuat ulang, masa booking berakhir, atau sudah lunas. Hubungi admin untuk link terbaru.";
    return (
      <section className="mx-auto max-w-[1280px] px-5 pb-20 pt-12 lg:px-10 lg:pt-20">
        <KepalaHalaman eyebrow="Tagihan" deskripsi={boleh ? teks : "Terlalu banyak percobaan. Coba lagi sebentar lagi."}>{alasan === "lunas" ? "Sudah lunas" : <>Link tidak <em className="text-mocha-500">berlaku</em></>}</KepalaHalaman>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={linkWA(wa, kode ? `Halo Presiden Ball Phyton, link tagihan pesanan ${kode} tidak berlaku. Boleh minta yang baru?` : "Halo Presiden Ball Phyton, saya butuh link tagihan.")} className="tombol-tekan inline-flex items-center gap-2 rounded-pil px-8 py-[15px] text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}><MessageCircle size={18} strokeWidth={1.6} aria-hidden /> Hubungi admin via WA</a>
          {kode && <Link href={`/pesanan/${kode}`} className="tombol-tekan inline-flex items-center rounded-pil border border-mocha-900 px-8 py-[15px] text-base font-medium">Lihat status pesanan</Link>}
        </div>
      </section>
    );
  }
  const t = h.data, r = t.rincian;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-20 pt-8 lg:px-10 lg:pt-14">
      <KepalaHalaman eyebrow={`Pesanan ${t.kode}`}>Pelunasan <em className="text-mocha-500">{t.tipe === "booking" ? "booking" : "PO"}</em></KepalaHalaman>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-14">
        <div className="flex flex-col gap-6">
          <RingkasUlar ular={t.ular} />
          <div className="rounded-[22px] border border-sand bg-putih-hangat p-5">
            <h2 className="font-display text-2xl font-semibold">Rincian</h2>
            <div className="mt-2 divide-y divide-sand">
              <Baris label="Harga ular" nilai={formatRupiah(r.harga + r.diskon)} />
              {r.diskon > 0 && <Baris label={`Diskon ${r.kodeDiskon ?? ""}`} nilai={`− ${formatRupiah(r.diskon)}`} />}
              <Baris label="DP sudah dibayar" nilai={`− ${formatRupiah(r.dp)}`} />
              <Baris label="Sisa harga" nilai={formatRupiah(r.sisaHarga)} />
              <Baris label="Ongkir" nilai={formatRupiah(r.ongkir)} />
              {t.tipe === "booking" && <Baris label="Biaya makan" kecil={`${r.minggu} minggu`} nilai={formatRupiah(r.biayaMakan)} />}
              <div className="flex items-baseline justify-between gap-4 pt-3"><span className="text-mocha-700">Total pelunasan</span><span className="tabular text-[28px] font-semibold">{formatRupiah(r.total)}</span></div>
            </div>
          </div>
          {t.bookingBatas && t.tipe === "booking" && <Hitung sampai={t.bookingBatas} judul={`Link berlaku sampai masa booking berakhir${t.sisaHari !== null ? ` (${t.sisaHari} hari)` : ""}`} />}
        </div>
        <div className="flex flex-col gap-6">
          {t.menungguKonfirmasi ? (
            <div className="rounded-[22px] border border-sand bg-putih-hangat p-6" role="status">
              <p className="font-display text-2xl font-semibold">Menunggu konfirmasi</p>
              <p className="mt-2 text-[15px] text-mocha-700">Bukti pelunasanmu sudah masuk dan sedang dicek admin.</p>
              <Link href={`/pesanan/${t.kode}`} className="mt-4 inline-block text-[15px] font-medium">Lihat status pesanan →</Link>
            </div>
          ) : (
            <>
              {t.alasanTolak && <div className="rounded-[22px] border border-bata bg-[#FBEDE9] px-5 py-4" role="alert"><p className="text-sm font-medium text-bata">Bukti sebelumnya ditolak</p><p className="mt-1 text-[15px]">{t.alasanTolak}</p></div>}
              <PanelBayar token={token} nominal={r.total} rekening={t.rekening} wa={t.wa} judul="Bayar pelunasan" tombol="Kirim bukti pelunasan" />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
