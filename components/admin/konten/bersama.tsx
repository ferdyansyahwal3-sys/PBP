"use client";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import type { HasilKonten } from "@/app/admin/(panel)/konten/aksi";
import { useToast } from "@/components/admin/Toast";
import { inputAdmin } from "@/components/transaksi/admin/Dialog";
import { cekBerkas, kompresFoto, unggah } from "@/lib/unggah";

export const kartu = "d-kaca p-5 lg:p-6";
export const area = "w-full rounded-[18px] border border-sand bg-putih-hangat px-4 py-3 text-[15px] leading-[1.6]";
export const tombolEmas = "d-tombolEmas tombol-tekan inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-pil px-5 text-[14px] font-semibold disabled:opacity-60";
export const tombolSub = "d-tombolSub tombol-tekan inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-pil px-4 text-[14px] font-medium disabled:opacity-60";
const bulat = "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-sand disabled:opacity-40";

export function Isian({ label, nilai, onUbah, baris, maks, hint }: { label: string; nilai: string; onUbah: (v: string) => void; baris?: number; maks?: number; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      {baris ? <textarea className={`${area} font-normal`} rows={baris} maxLength={maks} value={nilai} onChange={(e) => onUbah(e.target.value)} />
        : <input className={`${inputAdmin} font-normal`} maxLength={maks} value={nilai} onChange={(e) => onUbah(e.target.value)} />}
      {hint && <span className="text-[13px] font-normal text-mocha-700">{hint}</span>}
    </label>
  );
}

export function useSimpan() {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const simpan = (f: () => Promise<HasilKonten>, selesai?: () => void) =>
    mulai(async () => {
      const h = await f();
      toast(h.ok ? "Tersimpan" : h.error, !h.ok);
      if (h.ok) selesai?.();
    });
  return { proses, simpan };
}

/** Peringatan sebelum menutup tab bila ada perubahan belum disimpan. */
export function useBelumSimpan(awal: unknown, sekarang: unknown) {
  const kotor = JSON.stringify(awal) !== JSON.stringify(sekarang);
  useEffect(() => {
    if (!kotor) return;
    const f = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [kotor]);
  return kotor;
}

/** Tombol hapus dua langkah. */
export function Hapus({ onYa, apa }: { onYa: () => void; apa: string }) {
  const [yakin, setYakin] = useState(false);
  return yakin ? (
    <span className="inline-flex gap-2">
      <button type="button" onClick={() => { setYakin(false); onYa(); }} className={`${tombolSub} !text-bata`}>Ya, hapus</button>
      <button type="button" onClick={() => setYakin(false)} className={tombolSub}>Batal</button>
    </span>
  ) : (
    <button type="button" onClick={() => setYakin(true)} aria-label={`Hapus ${apa}`} className={`${bulat} !border-bata text-bata`}><Trash2 size={16} aria-hidden /></button>
  );
}

export function geser<T>(l: T[], i: number, d: number): T[] {
  const n = [...l], j = i + d;
  if (j < 0 || j >= n.length) return l;
  [n[i], n[j]] = [n[j], n[i]];
  return n;
}

export function Urutan({ i, n, onGeser, onHapus, apa }: { i: number; n: number; onGeser: (d: number) => void; onHapus: () => void; apa: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => onGeser(-1)} disabled={i === 0} aria-label={`Naikkan ${apa}`} className={bulat}><ArrowUp size={16} aria-hidden /></button>
      <button type="button" onClick={() => onGeser(1)} disabled={i === n - 1} aria-label={`Turunkan ${apa}`} className={bulat}><ArrowDown size={16} aria-hidden /></button>
      <Hapus onYa={onHapus} apa={apa} />
    </div>
  );
}

export function Gambar({ url, onUbah, label = "Gambar" }: { url: string | null; onUbah: (u: string | null) => void; label?: string }) {
  const toast = useToast();
  const [proses, setProses] = useState(false);
  const pilih = async (file: File | undefined) => {
    if (!file) return;
    const salah = file.type.startsWith("video/") ? "Hanya gambar" : cekBerkas(file);
    if (salah) return toast(salah, true);
    setProses(true);
    try { onUbah(await unggah(await kompresFoto(file))); }
    catch (e) { toast((e as Error).message, true); }
    finally { setProses(false); }
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      {url && <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[14px] border border-sand"><Image src={url} alt="" fill sizes="80px" className="object-cover" /></span>}
      <label className={tombolSub}>
        <ImagePlus size={16} aria-hidden /> {proses ? "Mengunggah…" : url ? `Ganti ${label.toLowerCase()}` : `Pilih ${label.toLowerCase()}`}
        <input type="file" accept="image/*" className="sr-only" disabled={proses} onChange={(e) => { pilih(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {url && <button type="button" onClick={() => onUbah(null)} className={tombolSub}>Lepas</button>}
    </div>
  );
}

export function BarSimpan({ onSimpan, proses, kotor, children }: { onSimpan: () => void; proses: boolean; kotor: boolean; children?: React.ReactNode }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {children}
      <button type="button" onClick={onSimpan} disabled={proses || !kotor} className={tombolEmas}>{proses ? "Menyimpan…" : "Simpan"}</button>
      {kotor && <span className="text-[13px] text-mocha-700">Ada perubahan belum disimpan</span>}
    </div>
  );
}
