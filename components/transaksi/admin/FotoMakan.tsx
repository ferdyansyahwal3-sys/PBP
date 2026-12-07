"use client";
import { ImagePlus, Loader2, Send, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { hapusFotoMakanAksi } from "@/app/admin/(panel)/transaksi/aksi";
import { useToast } from "@/components/admin/Toast";
import { formatWaktu } from "@/lib/format";
import { MAKS_FOTO_MAKAN } from "@/lib/hitung/biaya";
import type { FotoMakan as Foto } from "@/lib/hitung/types";
import { kompresFoto } from "@/lib/unggah";
import { Dialog, inputAdmin, tombolBahaya, tombolUtama } from "./Dialog";

/** Foto owner memberi makan ular yang dibooking (S4): 1 foto = 1 minggu biaya makan. */
export function FotoMakan({ id, boleh, daftar, mingguDitagih }: { id: string; boleh: boolean; daftar: Foto[]; mingguDitagih: number | null }) {
  const toast = useToast();
  const router = useRouter();
  const [proses, mulai] = useTransition();
  const [kirim, setKirim] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [keterangan, setKeterangan] = useState("");
  const [hapus, setHapus] = useState<string | null>(null);
  const penuh = daftar.length >= MAKS_FOTO_MAKAN;

  async function unggah(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) return;
    const form = e.currentTarget;
    setKirim(true);
    try {
      const fd = new FormData();
      fd.set("id", id);
      fd.set("keterangan", keterangan);
      fd.set("file", await kompresFoto(file), "makan.webp");
      const res = await fetch("/api/admin/foto-makan", { method: "POST", body: fd });
      const j = await res.json().catch(() => ({}));
      if (!j.ok) throw new Error(j.error ?? "Gagal mengunggah foto");
      toast("Foto makan tersimpan");
      setFile(null); setKeterangan(""); form.reset();
      router.refresh();
    } catch (err) {
      toast((err as Error).message, true);
    } finally {
      setKirim(false);
    }
  }

  return (
    <section className="d-kaca p-5" aria-labelledby="judul-foto-makan">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="judul-foto-makan" className="font-display text-2xl font-semibold">Foto makan</h2>
        <span className="rounded-pil border border-sand px-3 py-0.5 text-[13px]">{daftar.length} dari {MAKS_FOTO_MAKAN} minggu</span>
      </div>
      <p className="mt-2 text-[15px] text-mocha-700">Satu foto dihitung 1 minggu biaya makan. Tanpa foto tidak ditagih. Pembeli melihatnya di akunnya.</p>
      {mingguDitagih !== null && mingguDitagih !== daftar.length && boleh && (
        <p className="mt-2 text-sm font-medium text-bata" role="status">Link tagihan menghitung {mingguDitagih} minggu, foto sekarang {daftar.length}. Pakai “Buat ulang” → “Hitung ulang nominal” di Link tagihan.</p>
      )}
      {daftar.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {daftar.map((f, i) => (
            <li key={f.id} className="d-sub flex flex-col p-2">
              <a href={`/api/admin/bukti?p=${encodeURIComponent(f.path)}`} target="_blank" rel="noreferrer" aria-label={`Buka foto makan minggu ${i + 1}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/admin/bukti?p=${encodeURIComponent(f.path)}`} alt={f.keterangan || `Foto makan minggu ${i + 1}`} className="aspect-square w-full rounded-[14px] object-cover" />
              </a>
              <p className="mt-2 text-sm font-medium">Minggu {i + 1}</p>
              <p className="text-xs text-mocha-700">{formatWaktu(f.dibuat_pada)}</p>
              {f.keterangan && <p className="mt-1 break-words text-[13px]">{f.keterangan}</p>}
              {boleh && <button type="button" onClick={() => setHapus(f.id)} className="mt-1 inline-flex h-9 w-fit items-center gap-1.5 text-[13px] text-bata"><Trash2 size={14} aria-hidden /> Hapus</button>}
            </li>
          ))}
        </ul>
      )}
      {boleh && !penuh && (
        <form onSubmit={unggah} className="mt-4 flex flex-col gap-3">
          <div>
            <p className="mb-1.5 text-sm font-medium">Foto</p>
            <input id="foto-makan-berkas" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="peer sr-only" />
            <label htmlFor="foto-makan-berkas" className="tombol-tekan flex min-h-[112px] cursor-pointer flex-col items-center justify-center gap-2.5 rounded-[18px] border-2 border-dashed border-taupe bg-putih-hangat p-4 text-center peer-focus-visible:outline-2 peer-focus-visible:outline-mocha-900">
              <span className="d-tombolEmas inline-flex h-11 items-center gap-2 rounded-pil px-5 text-[15px] font-semibold"><ImagePlus size={17} aria-hidden /> {file ? "Ganti foto" : "Pilih foto"}</span>
              <span className="max-w-full break-all text-[13px] text-mocha-700">{file ? file.name : "Belum ada foto dipilih"}</span>
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Keterangan (opsional)
            <input value={keterangan} onChange={(e) => setKeterangan(e.target.value)} maxLength={200} className={inputAdmin} placeholder="mis. 1 ASF jumper, lahap" />
          </label>
          <button type="submit" disabled={kirim || !file} className={`${tombolUtama} d-tombolEmas w-fit disabled:opacity-60`}>
            {kirim ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Send size={16} aria-hidden />} {kirim ? "Mengunggah…" : "Kirim foto makan"}
          </button>
        </form>
      )}
      {!boleh && daftar.length === 0 && <p className="mt-2 text-[13px] text-mocha-700">Bisa diisi saat DP sudah diterima dan booking belum lunas.</p>}
      {hapus && (
        <Dialog judul="Hapus foto makan?" onTutup={() => setHapus(null)}>
          <p className="text-[15px] text-mocha-700">Minggu makan ini tidak ditagih lagi. Foto tidak bisa dikembalikan.</p>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setHapus(null)} className="rounded-pil px-5 py-3 text-[15px]">Batal</button>
            <button type="button" disabled={proses} onClick={() => mulai(async () => { const h = await hapusFotoMakanAksi(hapus); toast(h.ok ? "Foto dihapus" : h.error, !h.ok); setHapus(null); })} className={tombolBahaya}>Hapus foto</button>
          </div>
        </Dialog>
      )}
    </section>
  );
}
