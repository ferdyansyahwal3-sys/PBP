"use client";
import { Copy, MessageCircle, PackageCheck, Trash2, Truck, Undo2 } from "lucide-react";
import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { catatanAksi, hapusTransaksiAksi, kirimAksi, refundAksi, returAksi, statusAksi, tagihanAksi } from "@/app/admin/(panel)/transaksi/aksi";
import { formatRupiah, linkWA, titikRibuan } from "@/lib/format";
import { JUDUL_TEMPLATE, templateWA, type JenisTemplate } from "@/lib/hitung/wa";
import type { DetailAdmin } from "@/lib/repo/transaksi-types";
import { Dialog, inputAdmin, tombolBahaya, tombolOutline, tombolUtama } from "./Dialog";


/** Progres pengiriman, link tagihan, refund, template WA, catatan (PRD halaman 16). */
function templateAwal(d: DetailAdmin): JenisTemplate {
  const { status, order: { tipe } } = d;
  switch (status) {
    case "menunggu_pembayaran": return d.payments.some((p) => p.status === "ditolak") ? "ditolak" : "pengingat_bayar";
    case "menunggu_konfirmasi": return "diterima";
    case "dikemas": return "dikemas";
    case "dikirim": return "resi";
    case "retur": return "retur";
    case "kedaluwarsa": return "hangus";
    case "batal": return tipe === "booking" ? "hangus" : "refund";
    default: return d.linkTagihan ? "tagihan" : d.h3 ? "pengingat_h3" : "dibayar";
  }
}

export function PanelAksi({ d }: { d: DetailAdmin }) {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [dlg, setDlg] = useState<null | "kirim" | "retur" | "batal" | "tagihanUlang" | "hapus">(null);
  const [kurir, setKurir] = useState(""), [resi, setResi] = useState(""), [ongkirAktual, setOngkirAktual] = useState("");
  const [alasan, setAlasan] = useState(""), [nominal, setNominal] = useState(String(d.biaya.dibayar));
  const [tpl, setTpl] = useState<JenisTemplate>(templateAwal(d));
  const [catatan, setCatatan] = useState(d.order.catatan_admin ?? "");
  const o = d.order, a = d.aksi;

  const tindak = (f: () => Promise<{ ok: boolean; error?: string }>, sukses: string, tutup = true) =>
    mulai(async () => { const h = await f(); toast(h.ok ? sukses : (h.error ?? "Gagal"), !h.ok); if (h.ok && tutup) setDlg(null); });

  // Diisi setelah mount supaya HTML server dan klien sama (hindari hydration mismatch).
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");
  const linkLengkap = d.linkTagihan ? origin + d.linkTagihan : null;
  const hp = o.hp;
  const pesanWA = useMemo(() => templateWA(tpl, {
    nama: o.nama, kode: o.kode, ular: d.ular?.nama ?? "ular", tipe: o.tipe, total: o.total, sisa: d.rincianTagihan?.total ?? Math.max(0, o.total - (o.dp_nominal ?? 0)), dp: o.dp_nominal,
    dibatalkan: d.status === "batal", alasan: [...d.payments].reverse().find((p) => p.status === "ditolak")?.alasan_tolak, kurir: o.kurir, resi: o.no_resi, sisaHari: d.sisaHari,
    linkTagihan: d.linkTagihan, refund: d.refundDefault || o.refund_nominal, returAlasan: o.retur_alasan, rp: formatRupiah, origin,
  }), [tpl, d, o, origin]);
  const salin = async (t: string, ok: string) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch { toast("Gagal menyalin", true); } };

  return (
    <div className="flex flex-col gap-6">
      {(a.dikemas || a.kirim || a.selesai || a.retur || a.kembaliKatalog || a.batal) && (
        <section className="d-kaca p-5">
          <h2 className="font-display text-2xl font-semibold">Progres pengiriman</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {a.dikemas && <button type="button" disabled={proses} onClick={() => tindak(() => statusAksi(o.id, "dikemas"), "Ditandai dikemas")} className={`${tombolOutline} d-tombolSub`}><PackageCheck size={16} aria-hidden /> Dikemas</button>}
            {a.kirim && <button type="button" onClick={() => setDlg("kirim")} className={`${tombolUtama} d-tombolEmas`}><Truck size={16} aria-hidden /> Dikirim</button>}
            {a.selesai && <button type="button" disabled={proses} onClick={() => tindak(() => statusAksi(o.id, "selesai"), "Pesanan selesai")} className={`${tombolUtama} d-tombolEmas`}>Selesai</button>}
            {a.retur && <button type="button" onClick={() => setDlg("retur")} className={`${tombolOutline} d-tombolSub`}><Undo2 size={16} aria-hidden /> Retur / klaim garansi</button>}
            {a.kembaliKatalog && <button type="button" disabled={proses} onClick={() => tindak(() => statusAksi(o.id, "kembaliKatalog"), "Ular dikembalikan ke katalog")} className={`${tombolOutline} d-tombolSub`}>Kembalikan ke katalog</button>}
            {a.batal && <button type="button" onClick={() => setDlg("batal")} className={tombolBahaya}>{d.status === "menunggu_pembayaran" || d.status === "menunggu_konfirmasi" ? "Batalkan pesanan" : "Batalkan transaksi"}</button>}
          </div>
          {o.no_resi && <p className="mt-4 text-[15px] text-mocha-700">{o.kurir} · resi <b className="text-mocha-900">{o.no_resi}</b>{o.ongkir_aktual != null && ` · ongkir aktual ${formatRupiah(o.ongkir_aktual)}`}</p>}
        </section>
      )}

      {(a.buatTagihan || d.linkTagihan) && (
        <section className="d-kaca p-5">
          <h2 className="font-display text-2xl font-semibold">Link tagihan pelunasan</h2>
          {d.rincianTagihan && (
            <dl className="mt-3 divide-y divide-sand text-[15px]">
              {([["Sisa harga", d.rincianTagihan.sisaHarga], [`Ongkir (${d.rincianTagihan.beratGram} g${d.rincianTagihan.tarif != null ? `, ${formatRupiah(d.rincianTagihan.tarif)}/kg` : ""})`, d.rincianTagihan.ongkir], ...(o.tipe === "booking" ? [[`Biaya makan (${d.rincianTagihan.minggu} minggu)`, d.rincianTagihan.biayaMakan] as [string, number]] : [])] as [string, number][]).map(([l, n]) => (
                <div key={l} className="flex justify-between py-1.5"><dt className="text-mocha-700">{l}</dt><dd className="tabular">{formatRupiah(n)}</dd></div>
              ))}
              <div className="flex justify-between py-2 font-semibold"><dt>Total pelunasan</dt><dd className="tabular">{formatRupiah(d.rincianTagihan.total)}</dd></div>
            </dl>
          )}
          <p className="mt-2 text-[13px] text-mocha-700">{o.token_tagihan_dibuat ? "Nominal sudah dibekukan saat link pertama dibuat." : "Nominal dibekukan saat link dibuat (berat dan tarif terbaru)."}</p>
          {linkLengkap ? (
            <div className="mt-4 flex flex-col gap-3">
              <input readOnly value={linkLengkap} aria-label="Link tagihan" className={`${inputAdmin} tabular text-sm`} onFocus={(e) => e.currentTarget.select()} />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => salin(linkLengkap, "Link tagihan tersalin")} className={`${tombolOutline} d-tombolSub`}><Copy size={16} aria-hidden /> Salin</button>
                <a href={linkWA(hp, templateWA("tagihan", { nama: o.nama, kode: o.kode, ular: d.ular?.nama ?? "ular", tipe: o.tipe, total: o.total, sisa: d.rincianTagihan?.total ?? 0, dp: o.dp_nominal, linkTagihan: d.linkTagihan, rp: formatRupiah, origin }))} target="_blank" rel="noreferrer" className={`${tombolUtama} d-tombolEmas`}><MessageCircle size={16} aria-hidden /> Kirim via WA</a>
                <button type="button" onClick={() => setDlg("tagihanUlang")} className={`${tombolOutline} d-tombolSub`}>Buat ulang</button>
              </div>
            </div>
          ) : (
            <button type="button" disabled={proses} onClick={() => tindak(() => tagihanAksi(o.id), "Link tagihan dibuat")} className={`${tombolUtama} d-tombolEmas mt-4`}>Buat link tagihan</button>
          )}
        </section>
      )}

      {o.tipe === "booking" && (d.status === "kedaluwarsa" || (d.status === "batal" && d.biaya.dibayar > 0)) && (
        <section className="d-kaca p-5">
          <h2 className="font-display text-2xl font-semibold">DP hangus</h2>
          <p className="mt-2 text-[15px] text-mocha-700">{d.status === "batal" ? "Booking dibatalkan." : "Masa booking berakhir tanpa pelunasan."} Sesuai aturan, DP {formatRupiah(d.biaya.dibayar)} tidak dikembalikan dan ular sudah kembali Ready.</p>
          <a href={linkWA(hp, templateWA("hangus", { nama: o.nama, kode: o.kode, ular: d.ular?.nama ?? "ular", tipe: o.tipe, total: o.total, sisa: 0, dp: o.dp_nominal, dibatalkan: d.status === "batal", rp: formatRupiah, origin }))} target="_blank" rel="noreferrer" className={`${tombolOutline} d-tombolSub mt-4`}><MessageCircle size={16} aria-hidden /> WA pemberitahuan</a>
        </section>
      )}
      {(a.refund || o.refund_pada) && (
        <section className="d-kaca p-5">
          <h2 className="font-display text-2xl font-semibold">Refund</h2>
          <p className="mt-2 text-[15px] text-mocha-700">{o.refund_pada ? "Refund sudah ditandai selesai." : o.tipe === "po" ? "PO tidak jadi: DP dikembalikan utuh." : "Nominal refund otomatis."} Transfer dilakukan manual, rekening pembeli ditanyakan lewat WA.</p>
          <p className="tabular mt-2 text-[28px] font-semibold">{formatRupiah(o.refund_nominal ?? d.refundDefault)}</p>
          {a.refund && (
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={linkWA(hp, templateWA(o.status === "retur" ? "retur" : "refund", { nama: o.nama, kode: o.kode, ular: d.ular?.nama ?? "ular", tipe: o.tipe, total: o.total, sisa: 0, dp: o.dp_nominal, refund: d.refundDefault, returAlasan: o.retur_alasan, rp: formatRupiah, origin }))} target="_blank" rel="noreferrer" className={`${tombolOutline} d-tombolSub`}><MessageCircle size={16} aria-hidden /> WA ke pembeli</a>
              <button type="button" disabled={proses} onClick={() => tindak(() => refundAksi(o.id), "Refund ditandai selesai", false)} className={`${tombolUtama} d-tombolEmas`}>{o.tipe === "po" ? "Tandai DP sudah dikembalikan" : "Tandai refund sudah dikirim"}</button>
            </div>
          )}
        </section>
      )}

      <section className="d-kaca p-5">
        <h2 className="font-display text-2xl font-semibold">WA siap kirim</h2>
        <div className="mt-3 flex flex-col gap-3">
          <select aria-label="Jenis pesan" value={tpl} onChange={(e) => setTpl(e.target.value as JenisTemplate)} className={inputAdmin}>
            {(Object.keys(JUDUL_TEMPLATE) as JenisTemplate[]).map((j) => <option key={j} value={j}>{JUDUL_TEMPLATE[j]}</option>)}
          </select>
          <p className="whitespace-pre-line rounded-[18px] bg-linen px-4 py-3 text-sm leading-[1.55]">{pesanWA}</p>
          <div className="flex flex-wrap gap-2">
            <a href={linkWA(hp, pesanWA)} target="_blank" rel="noreferrer" className={`${tombolUtama} d-tombolEmas`}><MessageCircle size={16} aria-hidden /> Buka WA</a>
            <button type="button" onClick={() => salin(pesanWA, "Pesan tersalin")} className={`${tombolOutline} d-tombolSub`}><Copy size={16} aria-hidden /> Salin</button>
          </div>
        </div>
      </section>

      <section className="d-kaca p-5">
        <h2 className="font-display text-2xl font-semibold">Catatan admin</h2>
        <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} rows={3} maxLength={1000} className="mt-3 w-full rounded-[18px] border border-sand bg-putih-hangat px-4 py-3 text-[15px]" aria-label="Catatan admin (internal)" />
        <button type="button" disabled={proses} onClick={() => mulai(async () => { await catatanAksi(o.id, catatan); toast("Catatan tersimpan"); })} className={`${tombolOutline} d-tombolSub mt-3`}>Simpan catatan</button>
      </section>

      <section className="d-kaca p-5">
        <h2 className="font-display text-2xl font-semibold">Hapus riwayat</h2>
        <p className="mt-2 text-[15px] text-mocha-700">{d.halanganHapus ?? "Hapus transaksi ini dari riwayat untuk selamanya."}</p>
        {!d.halanganHapus && <button type="button" onClick={() => setDlg("hapus")} className={`${tombolBahaya} mt-4`}><Trash2 size={16} aria-hidden /> Hapus transaksi</button>}
      </section>

      {dlg === "kirim" && (
        <Dialog judul="Tandai dikirim" onTutup={() => setDlg(null)}>
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-sm font-medium">Kurir<input value={kurir} onChange={(e) => setKurir(e.target.value)} className={inputAdmin} placeholder="JNE, J&T, Cargo…" /></label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">Nomor resi<input value={resi} onChange={(e) => setResi(e.target.value)} className={inputAdmin} /></label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">Ongkir aktual ke ekspedisi (opsional)<input value={titikRibuan(ongkirAktual)} onChange={(e) => setOngkirAktual(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className={inputAdmin} placeholder={titikRibuan(String(o.ongkir ?? 0))} /></label>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setDlg(null)} className="rounded-pil px-5 py-3 text-[15px]">Batal</button>
            <button type="button" disabled={proses} onClick={() => tindak(() => kirimAksi(o.id, kurir, resi, ongkirAktual ? Number(ongkirAktual) : null), "Ditandai dikirim")} className={`${tombolUtama} d-tombolEmas`}>Simpan</button>
          </div>
        </Dialog>
      )}
      {dlg === "retur" && (
        <Dialog judul="Retur / klaim garansi" onTutup={() => setDlg(null)}>
          <p className="mb-3 text-[15px] text-mocha-700">Ular tetap Sold. Transaksi ini tidak menghasilkan untung. Transfer refund dilakukan manual lewat WA.</p>
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-sm font-medium">Alasan<textarea value={alasan} onChange={(e) => setAlasan(e.target.value)} rows={2} className="rounded-[18px] border border-sand bg-putih-hangat px-4 py-3 text-[15px]" /></label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">Nominal refund<input value={titikRibuan(nominal)} onChange={(e) => setNominal(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className={inputAdmin} /><span className="text-[13px] font-normal text-mocha-700">Maksimal total yang sudah dibayar: {formatRupiah(d.biaya.dibayar)}</span></label>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setDlg(null)} className="rounded-pil px-5 py-3 text-[15px]">Batal</button>
            <button type="button" disabled={proses || !alasan.trim()} onClick={() => tindak(() => returAksi(o.id, alasan, Number(nominal || 0)), "Retur dicatat")} className={tombolBahaya}>Catat retur</button>
          </div>
        </Dialog>
      )}
      {dlg === "batal" && (
        <Dialog judul="Batalkan transaksi?" onTutup={() => setDlg(null)}>
          <p className="text-[15px] leading-[1.6] text-mocha-700">Ular dilepas kembali ke katalog. {o.tipe === "booking" && d.biaya.dibayar > 0 ? `DP ${formatRupiah(d.biaya.dibayar)} hangus dan tidak dikembalikan. ` : o.tipe === "po" && d.biaya.dibayar > 0 ? `DP ${formatRupiah(d.biaya.dibayar)} dikembalikan utuh (PO gagal). ` : ""}Pembeli tidak bisa membatalkan sendiri, jadi lakukan ini hanya atas permintaan atau kesepakatan lewat WA. Tindakan ini tidak bisa dibatalkan.</p>
          <label className="mt-3 flex flex-col gap-1.5 text-sm font-medium">Catatan (opsional)<input value={alasan} onChange={(e) => setAlasan(e.target.value)} className={inputAdmin} /></label>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setDlg(null)} className="rounded-pil px-5 py-3 text-[15px]">Kembali</button>
            <button type="button" disabled={proses} onClick={() => tindak(() => statusAksi(o.id, "batal", alasan), "Transaksi dibatalkan")} className={tombolBahaya}>Ya, batalkan</button>
          </div>
        </Dialog>
      )}
      {dlg === "hapus" && (
        <Dialog judul={`Hapus ${o.kode}?`} onTutup={() => setDlg(null)}>
          <p className="text-[15px] leading-[1.6] text-mocha-700">Data transaksi, riwayat, dan foto buktinya dihapus permanen. Angkanya juga hilang dari laporan keuangan, dan pembeli tidak bisa melacak kode ini lagi.{d.hapusSembunyikanUlar && ` ${d.ular?.nama ?? "Ular ini"} sudah terjual, jadi disembunyikan dari katalog supaya tidak tampil dijual lagi.`}</p>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setDlg(null)} className="rounded-pil px-5 py-3 text-[15px]">Kembali</button>
            <button type="button" disabled={proses} onClick={() => mulai(async () => { const h = await hapusTransaksiAksi(o.id); if (h && !h.ok) toast(h.error ?? "Gagal", true); })} className={tombolBahaya}>Ya, hapus permanen</button>
          </div>
        </Dialog>
      )}
      {dlg === "tagihanUlang" && (
        <Dialog judul="Buat ulang link tagihan?" onTutup={() => setDlg(null)}>
          <p className="text-[15px] leading-[1.6] text-mocha-700">Link lama langsung tidak berlaku. Nominal pelunasan tetap sama dengan yang sudah dibekukan, kecuali kamu pilih hitung ulang dengan berat, tarif, dan biaya makan terbaru.</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setDlg(null)} className="rounded-pil px-5 py-3 text-[15px]">Kembali</button>
            <button type="button" disabled={proses} onClick={() => tindak(() => tagihanAksi(o.id, true), "Link dibuat ulang dan nominal dihitung ulang")} className={`${tombolOutline} d-tombolSub`}>Hitung ulang nominal</button>
            <button type="button" disabled={proses} onClick={() => tindak(() => tagihanAksi(o.id, false), "Link dibuat ulang")} className={`${tombolUtama} d-tombolEmas`}>Buat ulang</button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
