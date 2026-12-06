"use client";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { simpanRekeningAksi } from "@/app/admin/(panel)/pengaturan/aksi-pembayaran";
import type { Rekening } from "@/lib/hitung/types";
import { inputAdmin, tombolOutline, tombolUtama } from "./Dialog";

const bg = { background: "var(--g-tombol)" } as const;
const kartu = "rounded-[22px] border border-sand bg-putih-hangat p-5 lg:p-6";

/** Tab Pembayaran: rekening toko tanpa batas jumlah, tambah, hapus, urutkan (Revisi 1 S5). */
export function TabRekening({ awal }: { awal: Rekening[] }) {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [rek, setRek] = useState<Rekening[]>(awal);
  const ubah = (i: number, k: keyof Rekening, v: string) => setRek((l) => l.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const geser = (i: number, d: number) => setRek((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const simpan = () => mulai(async () => { const h = await simpanRekeningAksi(rek); toast(h.ok ? "Tersimpan" : h.error, !h.ok); });

  return (
    <section className={`${kartu} mt-6`}>
      <h2 className="font-display text-2xl font-semibold">Rekening toko</h2>
      <p className="mt-1 text-[15px] text-mocha-700">Tidak ada batas jumlah rekening. Pembeli memilih rekening tujuan saat upload bukti. Urutan di sini = urutan tampil.</p>
      <ul className="mt-4 flex flex-col gap-4">
        {rek.length === 0 && <li className="text-[15px] text-mocha-700">Belum ada rekening. Tambah satu supaya pembeli bisa transfer.</li>}
        {rek.map((r, i) => (
          <li key={i} className="rounded-[18px] border border-sand p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="flex flex-col gap-1.5 text-sm font-medium">Bank<input className={inputAdmin} value={r.bank} onChange={(e) => ubah(i, "bank", e.target.value)} placeholder="BCA" /></label>
              <label className="flex flex-col gap-1.5 text-sm font-medium">No. rekening<input className={inputAdmin} value={r.no} inputMode="numeric" onChange={(e) => ubah(i, "no", e.target.value)} /></label>
              <label className="flex flex-col gap-1.5 text-sm font-medium">Atas nama<input className={inputAdmin} value={r.atas_nama} onChange={(e) => ubah(i, "atas_nama", e.target.value)} /></label>
            </div>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => geser(i, -1)} disabled={i === 0} aria-label="Naikkan" className="flex h-9 w-9 items-center justify-center rounded-full border border-sand disabled:opacity-40"><ArrowUp size={15} aria-hidden /></button>
              <button type="button" onClick={() => geser(i, 1)} disabled={i === rek.length - 1} aria-label="Turunkan" className="flex h-9 w-9 items-center justify-center rounded-full border border-sand disabled:opacity-40"><ArrowDown size={15} aria-hidden /></button>
              <button type="button" onClick={() => setRek((l) => l.filter((_, j) => j !== i))} aria-label="Hapus rekening" className="flex h-9 w-9 items-center justify-center rounded-full border border-bata text-bata"><Trash2 size={15} aria-hidden /></button>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setRek((l) => [...l, { bank: "", no: "", atas_nama: "" }])} className={tombolOutline}><Plus size={16} aria-hidden /> Tambah rekening</button>
        <button type="button" disabled={proses} onClick={simpan} className={tombolUtama} style={bg}>Simpan</button>
        <span className="text-[13px] text-mocha-700">{rek.length} rekening</span>
      </div>
    </section>
  );
}
