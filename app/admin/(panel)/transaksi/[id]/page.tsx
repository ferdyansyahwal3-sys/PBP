import type { Metadata } from "next";
import { ArrowLeft, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KirimUlangEmail } from "@/components/admin/email/KirimUlangEmail";
import { KepalaHalaman } from "@/components/admin/KepalaHalaman";
import { FotoMakan } from "@/components/transaksi/admin/FotoMakan";
import { AksiBukti } from "@/components/transaksi/admin/AksiBukti";
import { OngkirTambahan } from "@/components/transaksi/admin/OngkirTambahan";
import { PanelAksi } from "@/components/transaksi/admin/PanelAksi";
import { Baris } from "@/components/transaksi/Kolom";
import { PilOrder } from "@/components/transaksi/PilOrder";
import { RingkasUlar } from "@/components/transaksi/RingkasUlar";
import { Salin } from "@/components/transaksi/Salin";
import { Timeline } from "@/components/transaksi/Timeline";
import { formatRupiah, formatWaktu, linkWA } from "@/lib/format";
import { repoTransaksi } from "@/lib/repo/transaksi";

import "@/components/transaksi/admin/d2.css";

export const metadata: Metadata = { title: "Detail transaksi" };
const NAMA = { penuh: "Pembayaran penuh", dp: "DP", pelunasan: "Pelunasan" } as const;
const kartu = "d-kaca p-5";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const d = await repoTransaksi.detail((await params).id);
  if (!d) notFound();
  const o = d.order, b = d.biaya;
  // Alamat checkout disimpan satu baris: "jalan, RT x/RW y, Kel. a, Kec. b". Dipecah untuk label resi.
  const pecah = o.alamat.match(/^(.*), RT (.*)\/RW (.*), Kel\. (.*), Kec\. (.*)$/);
  const resi: [string, string][] = [
    ["Penerima", o.nama], ["No. HP", o.hp],
    ...((pecah
      ? [["Alamat", pecah[1]], ["RT / RW", `${pecah[2]} / ${pecah[3]}`], ["Kelurahan", pecah[4]], ["Kecamatan", pecah[5]]]
      : [["Alamat", o.alamat]]) as [string, string][]),
    ["Kota / Kab.", o.kota], ["Provinsi", o.wilayah_kunci ?? "-"], ["Kode pos", o.kode_pos],
  ];
  const alamat = `${o.nama}\n${o.hp}\n${o.alamat}\n${o.kota}, ${o.wilayah_kunci ?? ""} ${o.kode_pos}`;
  const sapaan = `Halo kak ${o.nama}, dari Presiden Ball Phyton soal pesanan ${o.kode}.`;
  const riwayat = (
    <section className={kartu}>
      <h2 className="font-display text-2xl font-semibold">Riwayat</h2>
      <div className="mt-4"><Timeline events={d.events} /></div>
    </section>
  );
  return (
    <div className="d2 d2-detail mx-auto max-w-[1100px]">
      <Link href="/admin/transaksi" className="mb-4 inline-flex items-center gap-1.5 text-sm text-mocha-700"><ArrowLeft size={15} aria-hidden /> Transaksi</Link>
      <KepalaHalaman>
        <p className="text-xs font-medium uppercase tracking-[3px]" style={{ color: "var(--d-redup)" }}>{o.tipe === "order" ? "Order" : o.tipe === "po" ? "PO" : "Booking"}</p>
        <h1 className="tabular mt-1 text-[28px] font-semibold tracking-[1px] lg:text-[34px]">{o.kode}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2"><PilOrder status={d.status} label={d.label} />{d.h3 && <span className="rounded-pil border border-bata px-3 py-1 text-[13px] text-bata">H-3, sisa {d.sisaHari} hari</span>}</div>
        <a href={linkWA(o.hp, sapaan)} target="_blank" rel="noreferrer" className="d-tombolEmas tombol-tekan mt-5 inline-flex h-11 items-center gap-2 rounded-pil px-5 text-[15px] font-semibold"><MessageCircle size={16} aria-hidden /> WA pembeli</a>
      </KepalaHalaman>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
        <div className="flex flex-col gap-6">
          <section className={kartu}>
            <h2 className="font-display text-2xl font-semibold">Pembeli dan alamat kirim</h2>
            <dl className="mt-3 divide-y divide-sand text-[15px]">
              {resi.map(([l, v]) => (
                <div key={l} className="flex gap-3 py-1.5"><dt className="w-24 shrink-0 text-mocha-700">{l}</dt><dd className="min-w-0 break-words font-medium">{l === "No. HP" ? <a href={linkWA(o.hp, sapaan)} target="_blank" rel="noreferrer" className="underline underline-offset-4">{v}</a> : v}</dd></div>
              ))}
              {o.email && <div className="flex gap-3 py-1.5"><dt className="w-24 shrink-0 text-mocha-700">Email</dt><dd className="min-w-0 break-all">{o.email}</dd></div>}
            </dl>
            <div className="mt-3"><Salin teks={alamat} label="Salin alamat" /></div>
          </section>

          <RingkasUlar ular={d.ular} tautan={false} bingkai="d-kaca" />
          {d.ular && <Link href={`/admin/ular/${d.ular.id}`} className="-mt-3 w-fit text-sm font-medium">Buka di form ular →</Link>}

          <section className={kartu}>
            <h2 className="font-display text-2xl font-semibold">Biaya</h2>
            <div className="mt-2 divide-y divide-sand">
              <Baris label="Harga" nilai={formatRupiah(b.harga + b.diskon)} />
              {b.diskon > 0 && <Baris label={`Diskon ${b.kodeDiskon ?? ""}`} nilai={`−${formatRupiah(b.diskon)}`} />}
              <Baris label="Ongkir (snapshot)" kecil={o.berat_gram_snapshot ? `${o.berat_gram_snapshot} g × ${formatRupiah(o.tarif_snapshot ?? 0)}/kg` : undefined} nilai={formatRupiah(b.ongkir)} />
              {b.dp !== null && <Baris label={`DP${o.dp_persen ? ` ${o.dp_persen}%` : ""}`} nilai={formatRupiah(b.dp)} />}
              {b.biayaMakan !== null && <Baris label="Biaya makan" nilai={formatRupiah(b.biayaMakan)} />}
              <Baris label="Total" nilai={formatRupiah(b.total)} tebal />
              <Baris label="Sudah dibayar" nilai={formatRupiah(b.dibayar)} />
              <Baris label="Sisa" nilai={formatRupiah(b.sisa)} tebal />
              {d.tambahan.some((t) => t.status === "acc") && <Baris label="Ongkir tambahan (sudah lunas)" nilai={formatRupiah(d.tambahan.filter((t) => t.status === "acc").reduce((a, t) => a + t.nominal, 0))} />}
              {o.ongkir_aktual != null && <Baris label="Ongkir aktual (ekspedisi)" nilai={formatRupiah(o.ongkir_aktual)} />}
            </div>
          </section>

          <section className={kartu}>
            <h2 className="font-display text-2xl font-semibold">Pembayaran</h2>
            {d.payments.length === 0 && <p className="mt-2 text-[15px] text-mocha-700">Belum ada bukti masuk.</p>}
            <ul className="mt-3 flex flex-col gap-5">
              {[...d.payments].reverse().map((p) => (
                <li key={p.id} className="border-t border-sand pt-4 first:border-0 first:pt-0">
                  {p.status === "menunggu" ? (
                    <div className="d-sub p-4"><AksiBukti paymentId={p.id} jenis={p.jenis} nominal={p.nominal} path={p.bukti_path} rekening={p.rekening_tujuan} /></div>
                  ) : (
                    <div className="flex gap-4">
                      {p.bukti_path && (
                        <a href={`/api/admin/bukti?p=${encodeURIComponent(p.bukti_path)}`} target="_blank" rel="noreferrer" aria-label="Buka bukti ukuran penuh">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/api/admin/bukti?p=${encodeURIComponent(p.bukti_path)}`} alt="Bukti transfer" className="h-24 w-[72px] rounded-[14px] border border-sand object-cover" />
                        </a>
                      )}
                      <div className="text-[15px]">
                        <p className="font-medium">{NAMA[p.jenis]} · {formatRupiah(p.nominal)}</p>
                        <p className="text-mocha-700">{p.status === "acc" ? "Dikonfirmasi" : "Ditolak"}{p.dikonfirmasi_pada ? ` · ${formatWaktu(p.dikonfirmasi_pada)}` : ""}</p>
                        {p.rekening_tujuan && <p className="text-[13px] text-mocha-700">Ke {p.rekening_tujuan}</p>}
                        {p.alasan_tolak && <p className="mt-1 text-sm text-bata">{p.alasan_tolak}</p>}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <KirimUlangEmail orderId={o.id} email={o.email} adaBayar={d.payments.some((p) => p.status === "acc")} />
          <OngkirTambahan id={o.id} boleh={d.bolehTambahOngkir} daftar={d.tambahan} nama={o.nama} kode={o.kode} hp={o.hp} />

          {o.tipe !== "booking" && riwayat}
        </div>
        {/* HP: panel aksi paling bawah. Desktop booking: baris kedua = Foto makan di kiri, Riwayat di sampingnya. */}
        <div className="order-last lg:order-none"><PanelAksi d={d} /></div>
        {o.tipe === "booking" && (
          <>
            <div><FotoMakan id={o.id} boleh={d.bolehFotoMakan} daftar={d.fotoMakan} mingguDitagih={d.mingguDitagih} /></div>
            <div>{riwayat}</div>
          </>
        )}
      </div>
    </div>
  );
}
