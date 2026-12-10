"use client";
import { Check, X } from "lucide-react";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { accAksi, accTambahanAksi, tolakAksi, tolakTambahanAksi } from "@/app/admin/(panel)/transaksi/aksi";
import { formatRupiah } from "@/lib/format";
import { Dialog, tombolBahaya, tombolUtama } from "./Dialog";

const ALASAN = ["Nominal kurang", "Bukti buram", "Transfer belum masuk", "Lainnya"];

/** Pratinjau bukti + Acc / Tolak sekali klik (PRD halaman 15–16). */
export function AksiBukti({ paymentId, jenis, nominal, path, rekening, ringkas = false, tambahan = false }: {
  /** id pembayaran, atau id ongkir tambahan bila `tambahan` */
  paymentId: string; jenis: string; nominal: number; path: string | null; rekening: string | null; ringkas?: boolean; tambahan?: boolean;
}) {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [tolak, setTolak] = useState(false);
  const [alasan, setAlasan] = useState(ALASAN[0]);
  const [catatan, setCatatan] = useState("");
  const gambar = path ? `/api/admin/bukti?p=${encodeURIComponent(path)}` : null;

  function acc() {
    mulai(async () => { const h = await (tambahan ? accTambahanAksi(paymentId) : accAksi(paymentId)); toast(h.ok ? "Pembayaran dikonfirmasi" : h.error, !h.ok); });
  }
  function kirimTolak() {
    const teks = alasan === "Lainnya" ? catatan.trim() : catatan.trim() ? `${alasan}. ${catatan.trim()}` : alasan;
    mulai(async () => {
      const h = await (tambahan ? tolakTambahanAksi(paymentId, teks) : tolakAksi(paymentId, teks));
      toast(h.ok ? "Bukti ditolak, pembeli diberi batas baru" : h.error, !h.ok);
      if (h.ok) setTolak(false);
    });
  }

  // ringkas (kartu "Perlu tindakan" di dashboard): tombol lebih kecil
  const kecil = ringkas ? " min-h-9 gap-1! px-3! py-1.5! text-[13px]!" : "";
  const ikon = ringkas ? 14 : 16;

  return (
    <div className={`flex ${ringkas ? "flex-wrap items-center gap-3" : "flex-col gap-4"}`}>
      {gambar && (
        <a href={gambar} target="_blank" rel="noreferrer" aria-label="Buka bukti ukuran penuh" className="block shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={gambar} alt="Bukti transfer" className={ringkas ? "h-24 w-[72px] rounded-[14px] border border-sand object-cover" : "max-h-[420px] w-full rounded-[18px] border border-sand object-contain"} />
        </a>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm text-mocha-700">{tambahan ? "Ongkir tambahan" : jenis === "dp" ? "DP" : jenis === "pelunasan" ? "Pelunasan" : "Pembayaran penuh"}{rekening ? ` · ke ${rekening}` : ""}</p>
        <p className="tabular text-xl font-semibold">{formatRupiah(nominal)}</p>
        <div className={`mt-3 flex flex-wrap ${ringkas ? "gap-1.5" : "gap-2"}`}>
          <button type="button" onClick={acc} disabled={proses} className={tombolUtama + kecil} style={{ background: "var(--g-tombol)" }}><Check size={ikon} strokeWidth={1.8} aria-hidden /> Acc</button>
          <button type="button" onClick={() => setTolak(true)} disabled={proses} className={tombolBahaya + kecil}><X size={ikon} strokeWidth={1.8} aria-hidden /> Tolak</button>
        </div>
      </div>
      {tolak && (
        <Dialog judul="Tolak bukti pembayaran" onTutup={() => setTolak(false)}>
          <p className="mb-3 text-[15px] text-mocha-700">{tambahan ? "Pembeli melihat alasan ini di halaman bayar ongkir tambahan dan bisa mengunggah bukti baru." : "Pembeli melihat alasan ini di halaman lacak dan mendapat batas bayar baru."}</p>
          <div className="mb-3 flex flex-wrap gap-2">
            {ALASAN.map((a) => (
              <button key={a} type="button" aria-pressed={alasan === a} onClick={() => setAlasan(a)} className={`rounded-pil border px-4 py-2 text-sm ${alasan === a ? "border-mocha-900 font-medium text-krem" : "border-sand bg-putih-hangat"}`} style={alasan === a ? { background: "var(--g-tombol)" } : undefined}>{a}</button>
            ))}
          </div>
          <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} rows={2} placeholder={alasan === "Lainnya" ? "Tulis alasan" : "Catatan tambahan (opsional)"} className="w-full rounded-[18px] border border-sand bg-putih-hangat px-4 py-3 text-[15px]" />
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={() => setTolak(false)} className="rounded-pil px-5 py-3 text-[15px]">Batal</button>
            <button type="button" onClick={kirimTolak} disabled={proses || (alasan === "Lainnya" && !catatan.trim())} className={tombolBahaya}>Tolak bukti</button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
