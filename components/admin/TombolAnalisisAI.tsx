"use client";
import { AlertCircle, Check, Copy, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";
import { bangunPromptManual } from "@/lib/ai/prompt";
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
  nama,
  morph,
  deskripsiSaatIni,
  onHasil,
}: {
  nama: string;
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
  const [tempel, setTempel] = useState("");
  const [tersalin, setTersalin] = useState(false);
  const kosong = morph.trim().length === 0;
  const prompt = bangunPromptManual(nama.trim() || morph.trim(), morph.trim());

  async function salin() {
    try {
      await navigator.clipboard.writeText(prompt);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 1500);
    } catch {
      toast("Tidak bisa menyalin otomatis. Pilih teksnya lalu salin manual.", true);
    }
  }

  /** teks baru masuk ke deskripsi; bila deskripsi sudah terisi, tanya dulu */
  function pakai(teks: string, pesan: string) {
    if (deskripsiSaatIni.trim() && deskripsiSaatIni.trim() !== teks) setTahan(teks);
    else { onHasil(teks); toast(pesan); }
  }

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
      pakai(h.teks, h.demo ? "Contoh demo dimasukkan ke deskripsi" : "Draft deskripsi dari AI dimasukkan");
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
          ? "Isi nama ular dulu. AI baru dipanggil saat tombol diklik."
          : "Hasilnya penjelasan morph secara umum, bukan klaim untuk ular ini. Baca dan edit dulu sebelum disimpan."}
      </p>
      {galat && (
        <p role="alert" className="flex items-start gap-1.5 text-[13px] text-bata">
          <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden /> {galat}
        </p>
      )}
      {galat && !kosong && (
        <div className="flex flex-col gap-3 rounded-[18px] border border-sand bg-krem p-3.5">
          <p className="text-sm font-medium">Tulis lewat AI lain: salin prompt ini, tempel di ChatGPT atau Gemini, lalu bawa hasilnya ke sini.</p>
          <label className="flex flex-col gap-1.5 text-[13px] text-mocha-700">
            Prompt
            <textarea readOnly rows={5} value={prompt} onFocus={(e) => e.currentTarget.select()} className="w-full rounded-[14px] border border-sand bg-putih-hangat px-4 py-3 text-[13px] leading-[1.55] text-mocha-900" />
          </label>
          <button type="button" onClick={salin} className={`${tombol} max-w-full self-start !px-4 !text-[13px]`}>
            {tersalin ? <Check size={16} strokeWidth={1.8} aria-hidden /> : <Copy size={16} strokeWidth={1.6} aria-hidden />}
            <span aria-live="polite">{tersalin ? "Tersalin" : "Salin prompt"}</span>
          </button>
          <label className="flex flex-col gap-1.5 text-[13px] text-mocha-700">
            Tempel penjelasan di sini
            <textarea rows={5} maxLength={3000} value={tempel} onChange={(e) => setTempel(e.target.value)} className="w-full rounded-[14px] border border-sand bg-putih-hangat px-4 py-3 text-[15px] text-mocha-900" />
          </label>
          <button type="button" disabled={!tempel.trim()} onClick={() => pakai(tempel.trim(), "Penjelasan dimasukkan ke deskripsi")} className={`${tombol} max-w-full self-start !px-4 !text-[13px]`}>
            Masukkan ke deskripsi
          </button>
        </div>
      )}
      {tahan && (
        <div role="alert" className="flex flex-col gap-2.5 rounded-[18px] border border-sand bg-krem p-3.5">
          <p className="text-sm font-medium">Deskripsi sudah ada isinya. Ganti dengan teks baru ini?</p>
          <p className="max-h-28 overflow-y-auto whitespace-pre-line text-[13px] leading-[1.55] text-mocha-700">{tahan}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { onHasil(tahan); setTahan(null); toast("Deskripsi diganti"); }} className={`${tombol} text-krem`} style={{ background: "var(--g-tombol)" }}>
              Ganti
            </button>
            <button type="button" onClick={() => setTahan(null)} className={tombol}>Simpan yang lama</button>
          </div>
        </div>
      )}
    </div>
  );
}
