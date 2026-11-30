"use client";
import { AlertCircle, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";
import { useToast } from "./Toast";

type Hasil =
  | { ok: true; teks: string; dariCache: boolean; demo: boolean }
  | { ok: false; kode: string; pesan: string };

/**
 * Tombol "Analisis AI" untuk form ular (PRD §5.7). AI hanya dipanggil saat tombol diklik.
 * Hasil masuk ke deskripsi sebagai draft lewat `onHasil` (bisa diedit). Bila deskripsi sudah ada isinya,
 * hasil ditahan dulu dan pemilik memilih "Ganti" atau "Simpan yang lama" (tidak menimpa diam-diam).
 */
export function TombolAnalisisAI({
  morph,
  deskripsiSaatIni,
  onHasil,
}: {
  /** nama morph (bila kosong, pakai nama ular) */
  morph: string;
  deskripsiSaatIni: string;
  onHasil: (teks: string) => void;
}) {
  const toast = useToast();
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [info, setInfo] = useState<{ dariCache: boolean; demo: boolean } | null>(null);
  const [tahan, setTahan] = useState<string | null>(null);
  const [sudahPernah, setSudahPernah] = useState(false);
  const kosong = morph.trim().length === 0;

  async function jalankan(buatUlang: boolean) {
    setMemuat(true);
    setGalat(null);
    setTahan(null);
    try {
      const res = await fetch("/api/admin/ai/analisis", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ morph, buatUlang }),
      });
      const h = (await res.json().catch(() => null)) as Hasil | null;
      if (!h) throw new Error("kosong");
      if (!h.ok) {
        setGalat(h.pesan);
        return;
      }
      setSudahPernah(true);
      setInfo({ dariCache: h.dariCache, demo: h.demo });
      if (deskripsiSaatIni.trim() && deskripsiSaatIni.trim() !== h.teks) setTahan(h.teks);
      else {
        onHasil(h.teks);
        toast(h.demo ? "Contoh demo dimasukkan ke deskripsi" : "Draft deskripsi dari AI dimasukkan");
      }
    } catch {
      setGalat("AI sedang bermasalah. Coba lagi sebentar, atau isi deskripsi manual.");
    } finally {
      setMemuat(false);
    }
  }

  const tombol = "tombol-tekan inline-flex h-11 whitespace-nowrap items-center justify-center gap-2 rounded-pil border border-mocha-900 px-5 text-[15px] font-medium disabled:cursor-not-allowed disabled:opacity-50";
  return (
    <div className="flex flex-col gap-3 rounded-[22px] border border-sand bg-putih-hangat p-4" aria-busy={memuat}>
      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={() => jalankan(false)} disabled={kosong || memuat} className={tombol}>
          <Sparkles size={18} strokeWidth={1.6} aria-hidden /> {memuat ? "Menulis draft…" : "Analisis AI"}
        </button>
        {sudahPernah && (
          <button type="button" onClick={() => jalankan(true)} disabled={kosong || memuat} className={`${tombol} border-sand text-mocha-700`}>
            <RefreshCw size={16} strokeWidth={1.6} aria-hidden /> Buat ulang
          </button>
        )}
        {info && !memuat && (
          <span className="inline-flex items-center rounded-pil border border-sand px-3 py-1 text-[13px] text-mocha-700">
            {info.demo ? "Contoh demo, bukan hasil AI" : info.dariCache ? "Dari cache morph ini" : "Baru dari AI"}
          </span>
        )}
      </div>
      <p className="text-[13px] leading-[1.5] text-mocha-700">
        {kosong
          ? "Isi nama morph dulu. AI baru dipanggil saat tombol diklik."
          : "Hasilnya penjelasan morph secara umum, bukan klaim untuk ular ini. Baca dan edit dulu sebelum disimpan."}
      </p>
      {galat && (
        <p role="alert" className="flex items-start gap-1.5 text-[13px] text-bata">
          <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden /> {galat}
        </p>
      )}
      {tahan && (
        <div role="alert" className="flex flex-col gap-2.5 rounded-[18px] border border-sand bg-krem p-3.5">
          <p className="text-sm font-medium">Deskripsi sudah ada isinya. Ganti dengan draft AI?</p>
          <p className="max-h-28 overflow-y-auto whitespace-pre-line text-[13px] leading-[1.55] text-mocha-700">{tahan}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { onHasil(tahan); setTahan(null); toast("Deskripsi diganti dengan draft AI"); }} className={`${tombol} text-krem`} style={{ background: "var(--g-tombol)" }}>
              Ganti
            </button>
            <button type="button" onClick={() => setTahan(null)} className={tombol}>Simpan yang lama</button>
          </div>
        </div>
      )}
    </div>
  );
}
