"use client";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { simpanRekeningAksi } from "@/app/admin/(panel)/pengaturan/aksi-pembayaran";
import type { Rekening } from "@/lib/hitung/types";
import { BATAS_FOTO, TIPE_FOTO } from "@/lib/media";
import { cekBerkas, kompresFoto, unggah } from "@/lib/unggah";
import { inputAdmin, tombolOutline, tombolUtama } from "./Dialog";

const kartu = "d-kaca p-5 lg:p-6";

/** Tab Pembayaran: rekening toko tanpa batas jumlah, tambah, hapus, urutkan (Revisi 1 S5). */
export function TabRekening({ awal }: { awal: Rekening[] }) {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [rek, setRek] = useState<Rekening[]>(() => awal.filter((r) => !r.qris));
  const [qris, setQris] = useState(() => { const q = awal.find((r) => r.qris); return q?.qris ? { url: q.qris, atas_nama: q.atas_nama } : null; });
  const [mengunggah, setMengunggah] = useState(false);

  async function unggahQris(input: HTMLInputElement) {
    const f = input.files?.[0];
    input.value = "";
    if (!f) return;
    const e = f.type.startsWith("video/") ? "Pilih foto, bukan video" : cekBerkas(f);
    if (e) return toast(e, true);
    setMengunggah(true);
    try {
      // diunggah apa adanya supaya kodenya tetap tajam; hanya format/ukuran yang tidak diterima yang diolah dulu
      const url = await unggah(TIPE_FOTO.includes(f.type) && f.size <= BATAS_FOTO ? f : await kompresFoto(f));
      setQris((q) => ({ url, atas_nama: q?.atas_nama ?? "" }));
      toast("Foto QRIS terunggah. Tekan Simpan.");
    } catch (x) {
      toast(x instanceof Error ? x.message : "Upload gagal", true);
    } finally {
      setMengunggah(false);
    }
  }
  const ubah = (i: number, k: keyof Rekening, v: string) => setRek((l) => l.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const geser = (i: number, d: number) => setRek((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const simpan = () => mulai(async () => { const h = await simpanRekeningAksi(rek, qris); toast(h.ok ? "Tersimpan" : h.error, !h.ok); });

  return (
    <section className={`${kartu} mt-6`}>
      <h2 className="font-display text-2xl font-semibold">Rekening toko</h2>
      <p className="mt-1 text-[15px] text-mocha-700">Tidak ada batas jumlah rekening. Pembeli memilih rekening tujuan saat upload bukti. Urutan di sini = urutan tampil.</p>
      <ul className="mt-4 flex flex-col gap-4">
        {rek.length === 0 && <li className="text-[15px] text-mocha-700">Belum ada rekening. Tambah satu supaya pembeli bisa transfer.</li>}
        {rek.map((r, i) => (
          <li key={i} className="d-sub p-4">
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
      <button type="button" onClick={() => setRek((l) => [...l, { bank: "", no: "", atas_nama: "" }])} className={`${tombolOutline} d-tombolSub mt-4`}><Plus size={16} aria-hidden /> Tambah rekening</button>

      <h3 className="mt-7 font-display text-xl font-semibold">QRIS</h3>
      <p className="mt-1 text-[15px] text-mocha-700">Unggah foto kode QRIS toko. Pembeli bisa memilihnya di halaman bayar dan mengunduh gambarnya.</p>
      <div className="d-sub mt-3 flex flex-wrap items-start gap-4 p-4">
        <input id="foto-qris" type="file" accept="image/*" className="sr-only" disabled={mengunggah} onChange={(e) => unggahQris(e.target)} />
        <label htmlFor="foto-qris" className="flex h-40 w-32 shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-[14px] border-[1.5px] border-dashed border-taupe text-center text-[13px] text-mocha-700">
          {mengunggah ? "Mengunggah…" : qris ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qris.url} alt="Foto QRIS toko" className="h-full w-full bg-white object-contain" />
          ) : <><ImagePlus size={22} strokeWidth={1.5} aria-hidden /> Unggah foto</>}
        </label>
        {qris && (
          <div className="flex min-w-[180px] flex-1 flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-sm font-medium">Atas nama (opsional)<input className={inputAdmin} value={qris.atas_nama} maxLength={60} onChange={(e) => setQris({ ...qris, atas_nama: e.target.value })} /></label>
            <p className="text-[13px] text-mocha-700">Ketuk foto untuk mengganti.</p>
            <button type="button" onClick={() => setQris(null)} className="tautan self-start py-1 text-[13px] text-bata">Hapus QRIS</button>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button type="button" disabled={proses || mengunggah} onClick={simpan} className={`${tombolUtama} d-tombolEmas`}>Simpan</button>
        <span className="text-[13px] text-mocha-700">{rek.length} rekening{qris ? " + QRIS" : ""}</span>
      </div>
    </section>
  );
}
