"use client";
import { Download, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { deteksi, langkah, NAMA_PERAMBAN, PERANGKAT, type Deteksi, type Peramban, type Perangkat } from "@/lib/panduan-pasang";

type AjakanPasang = Event & { prompt: () => Promise<{ outcome: string }> };

// Chrome/Edge menawarkan pemasangan lewat event ini, sering sebelum popup dibuka: ditangkap begitu modul dimuat.
let ajakan: AjakanPasang | null = null;
const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach((f) => f());
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ajakan = e as AjakanPasang; kabari(); });
  window.addEventListener("appinstalled", () => { ajakan = null; kabari(); });
}
const langganan = (f: () => void) => { pendengar.add(f); return () => { pendengar.delete(f); }; };

/** M6: popup cara menaruh web di layar utama. Perangkat dan browser ditebak, bisa diganti. */
export function PanduanPasang({ onTutup, onSudah, admin = false }: { onTutup: () => void; onSudah?: () => void; admin?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [d] = useState<Deteksi>(() => deteksi(navigator.userAgent, navigator.maxTouchPoints));
  const [perangkat, setPerangkat] = useState<Perangkat>(d.perangkat);
  const [peramban, setPeramban] = useState<Peramban>(d.peramban);
  const tawaran = useSyncExternalStore(langganan, () => ajakan, () => null);
  useEffect(() => { if (ref.current && !ref.current.open) ref.current.showModal(); }, []);

  const info = PERANGKAT.find((p) => p.id === perangkat)!;
  const isi = langkah(perangkat, peramban);
  const cip = (aktif: boolean) => `tombol-tekan h-10 rounded-pil border px-4 text-sm ${aktif ? "border-mocha-900 font-medium text-krem" : "border-sand bg-putih-hangat"}`;
  const gaya = (aktif: boolean) => (aktif ? { background: "var(--g-tombol)" } : undefined);

  return (
    <dialog ref={ref} aria-labelledby="judul-pasang" onClose={onTutup} onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="anim-skala m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[480px] overflow-y-auto overscroll-contain rounded-[28px] bg-krem p-0 text-mocha-900 backdrop:bg-[rgba(40,26,10,.5)]">
      <div className="p-5 lg:p-7">
        <div className="flex items-start gap-4">
          <Image src="/ikon/ikon-192.png" alt="" width={56} height={56} className="rounded-[14px]" />
          <div className="flex-1">
            <h2 id="judul-pasang" className="font-display text-[28px] font-semibold leading-none">Taruh PBP di layar utama</h2>
            <p className="mt-2 text-[14px] leading-[1.5] text-mocha-700">{admin ? "Sekali ketuk untuk buka admin dan menerima notifikasi pesanan." : "Sekali ketuk untuk cek pesananmu, tanpa mencari link lagi."}</p>
          </div>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Tutup" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sand bg-putih-hangat"><X size={18} aria-hidden /></button>
        </div>

        {d.dalamAplikasi && <p className="mt-4 rounded-[18px] bg-linen px-4 py-3 text-[13px]">Kamu membuka web ini dari dalam aplikasi lain. Buka dulu di {d.perangkat === "iphone" || d.perangkat === "ipad" ? "Safari" : "Chrome"} (menu ⋯ → buka di browser), lalu ikuti langkah di bawah.</p>}

        {tawaran && perangkat === d.perangkat && (
          <button type="button" onClick={async () => { const r = await tawaran.prompt(); ajakan = null; kabari(); if (r.outcome === "accepted") (onSudah ?? (() => ref.current?.close()))(); }}
            className="tombol-tekan mt-4 flex w-full items-center justify-center gap-2 rounded-pil px-6 py-3 text-[15px] font-medium text-krem" style={{ background: "var(--g-tombol)" }}>
            <Download size={18} strokeWidth={1.8} aria-hidden /> Pasang sekarang
          </button>
        )}

        <p className="mt-5 text-[13px] font-medium">Perangkatmu</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Perangkat">
          {PERANGKAT.map((p) => <button key={p.id} type="button" aria-pressed={perangkat === p.id} className={cip(perangkat === p.id)} style={gaya(perangkat === p.id)} onClick={() => { setPerangkat(p.id); if (!p.peramban.includes(peramban)) setPeramban(p.peramban[0]); }}>{p.label}</button>)}
        </div>
        <p className="mt-4 text-[13px] font-medium">Browser</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Browser">
          {info.peramban.map((b) => <button key={b} type="button" aria-pressed={peramban === b} className={cip(peramban === b)} style={gaya(peramban === b)} onClick={() => setPeramban(b)}>{NAMA_PERAMBAN[b]}</button>)}
        </div>

        <ol className="mt-5 flex flex-col gap-3 rounded-[22px] border border-sand bg-putih-hangat p-4">
          {isi.langkah.map((l, i) => (
            <li key={l} className="flex gap-3 text-[15px] leading-[1.5]"><span className="w-5 shrink-0 font-display text-xl italic leading-[1.1] text-mocha-500">{i + 1}</span><span>{l}</span></li>
          ))}
        </ol>
        {isi.catatan && <p className="mt-3 text-[13px] leading-[1.5] text-mocha-700">{isi.catatan}</p>}
        <p className="mt-2 text-[13px] text-mocha-700">Nama menu bisa sedikit berbeda tergantung versi dan bahasa perangkat.</p>
        {onSudah && <button type="button" onClick={onSudah} className="tombol-tekan mt-5 w-full rounded-pil px-6 py-3 text-[15px] font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Sudah dipasang</button>}
        <button type="button" onClick={() => ref.current?.close()} className={`tombol-tekan w-full rounded-pil border border-mocha-900 px-6 py-3 text-[15px] font-medium ${onSudah ? "mt-3" : "mt-5"}`}>{onSudah ? "Nanti saja" : "Mengerti"}</button>
      </div>
    </dialog>
  );
}
