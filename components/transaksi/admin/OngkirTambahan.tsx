"use client";
import { Copy, MessageCircle, Plus } from "lucide-react";
import { useState, useSyncExternalStore, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { batalTambahanAksi, tambahOngkirAksi } from "@/app/admin/(panel)/transaksi/aksi";
import { formatRupiah, formatWaktu, linkWA, titikRibuan } from "@/lib/format";
import type { OngkirTambahan as Tambahan, StatusTambahan } from "@/lib/hitung/types";
import { AksiBukti } from "./AksiBukti";
import { Dialog, inputAdmin, tombolOutline, tombolUtama } from "./Dialog";

const LABEL: Record<StatusTambahan, string> = { menunggu_bayar: "Menunggu pembayaran", menunggu_konfirmasi: "Menunggu konfirmasi", acc: "Lunas", dibatalkan: "Dibatalkan" };
const CONTOH = ["Sehari sampai", "ONS (Over Night Service)", "Ongkir ke pulau lain"];

/** Tambah ongkir setelah pembayaran sukses (S3): nominal + keterangan → link bayar + unggah bukti untuk pembeli. */
export function OngkirTambahan({ id, boleh, daftar, nama, kode, hp }: { id: string; boleh: boolean; daftar: Tambahan[]; nama: string; kode: string; hp: string }) {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [buka, setBuka] = useState(false);
  const [nominal, setNominal] = useState(""), [catatan, setCatatan] = useState("");
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");
  if (!boleh && daftar.length === 0) return null;

  const simpan = () => mulai(async () => {
    const h = await tambahOngkirAksi(id, Number(nominal || 0), catatan);
    toast(h.ok ? "Link ongkir tambahan dibuat" : h.error, !h.ok);
    if (h.ok) { setBuka(false); setNominal(""); setCatatan(""); }
  });
  const salin = async (t: string) => { try { await navigator.clipboard.writeText(t); toast("Link tersalin"); } catch { toast("Gagal menyalin", true); } };

  return (
    <section className="d-kaca p-5" aria-labelledby="judul-ongkir-tambahan">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="judul-ongkir-tambahan" className="font-display text-2xl font-semibold">Ongkir tambahan</h2>
        {boleh && <button type="button" onClick={() => setBuka(true)} className={`${tombolOutline} d-tombolSub`}><Plus size={16} aria-hidden /> Tambah ongkir</button>}
      </div>
      {daftar.length === 0 && <p className="mt-2 text-[15px] text-mocha-700">Belum ada. Pakai tombol di atas bila pembeli minta layanan tambahan (sehari sampai, ONS) atau ongkir kurang.</p>}
      <ul className="mt-3 flex flex-col gap-5">
        {[...daftar].reverse().map((t) => {
          const link = `${origin}/ongkir/${t.token}`;
          return (
            <li key={t.id} className="border-t border-sand pt-4 first:border-0 first:pt-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="tabular text-xl font-semibold">{formatRupiah(t.nominal)}</p>
                <span className="rounded-pil border border-sand px-3 py-0.5 text-[13px]">{LABEL[t.status]}</span>
              </div>
              <p className="mt-1 text-[15px]">{t.catatan}</p>
              <p className="text-[13px] text-mocha-700">Dibuat {formatWaktu(t.dibuat_pada)}{t.dikonfirmasi_pada ? ` · lunas ${formatWaktu(t.dikonfirmasi_pada)}` : ""}</p>
              {t.alasan_tolak && t.status === "menunggu_bayar" && <p className="mt-1 text-sm text-bata">Bukti ditolak: {t.alasan_tolak}</p>}
              {t.status === "menunggu_konfirmasi" && <div className="d-sub mt-3 p-4"><AksiBukti tambahan paymentId={t.id} jenis="ongkir" nominal={t.nominal} path={t.bukti_path} rekening={t.rekening_tujuan} /></div>}
              {t.status === "menunggu_bayar" && (
                <div className="mt-3 flex flex-col gap-3">
                  <input readOnly value={link} aria-label="Link ongkir tambahan" className={`${inputAdmin} tabular text-sm`} onFocus={(e) => e.currentTarget.select()} />
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => salin(link)} className={`${tombolOutline} d-tombolSub`}><Copy size={16} aria-hidden /> Salin</button>
                    <a href={linkWA(hp, `Halo kak ${nama}, ada ongkir tambahan ${formatRupiah(t.nominal)} (${t.catatan}) untuk pesanan ${kode}. Bayar dan unggah buktinya lewat link ini: ${link}`)} target="_blank" rel="noreferrer" className={`${tombolUtama} d-tombolEmas`}><MessageCircle size={16} aria-hidden /> Kirim via WA</a>
                    <button type="button" disabled={proses} onClick={() => mulai(async () => { const h = await batalTambahanAksi(t.id); toast(h.ok ? "Ongkir tambahan dibatalkan" : h.error, !h.ok); })} className={`${tombolOutline} d-tombolSub`}>Batalkan</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {buka && (
        <Dialog judul="Tambah ongkir" onTutup={() => setBuka(false)}>
          <p className="mb-3 text-[15px] text-mocha-700">Pembeli mendapat link terpisah untuk membayar dan mengunggah buktinya. Tidak mengubah total pesanan.</p>
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-sm font-medium">Nominal (Rp)
              <input value={titikRibuan(nominal)} onChange={(e) => setNominal(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className={inputAdmin} placeholder="mis. 50.000" />
              {nominal && <span className="tabular text-[13px] font-normal text-mocha-700">{formatRupiah(Number(nominal))}</span>}
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">Keterangan
              <input value={catatan} onChange={(e) => setCatatan(e.target.value)} maxLength={200} className={inputAdmin} placeholder="mis. sehari sampai" />
            </label>
            <div className="flex flex-wrap gap-2">
              {CONTOH.map((c) => <button key={c} type="button" onClick={() => setCatatan(c)} className="rounded-pil border border-sand px-3 py-1.5 text-[13px]">{c}</button>)}
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setBuka(false)} className="rounded-pil px-5 py-3 text-[15px]">Batal</button>
            <button type="button" disabled={proses || !nominal || catatan.trim().length < 3} onClick={simpan} className={`${tombolUtama} d-tombolEmas`}>Buat link</button>
          </div>
        </Dialog>
      )}
    </section>
  );
}
