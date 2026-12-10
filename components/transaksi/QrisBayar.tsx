"use client";
import { Download } from "lucide-react";
import { useState } from "react";

/** Gambar QRIS toko di halaman bayar + tombol unduh (untuk dipindai dari galeri di aplikasi bank / e-wallet). */
export function QrisBayar({ url }: { url: string }) {
  const [proses, setProses] = useState(false);

  async function unduh() {
    setProses(true);
    try {
      // lewat blob: atribut download diabaikan browser bila gambarnya di domain lain (Supabase Storage)
      const r = await fetch(url);
      if (!r.ok) throw new Error();
      const b = await r.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = `QRIS-Presiden-Ball-Phyton.${b.type.split("/")[1]?.replace("jpeg", "jpg") || "png"}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    } catch {
      window.open(url, "_blank", "noopener"); // gagal mengunduh: buka gambarnya supaya bisa disimpan manual
    } finally {
      setProses(false);
    }
  }

  return (
    <div className="mt-3 flex flex-col items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="Kode QRIS Presiden Ball Phyton" className="w-full max-w-[280px] rounded-[14px] border border-sand bg-white object-contain p-2" />
      <button type="button" onClick={unduh} disabled={proses} className="tombol-tekan inline-flex items-center justify-center gap-2 rounded-pil border border-mocha-900 px-6 py-3 text-[15px] font-medium disabled:opacity-60">
        <Download size={18} strokeWidth={1.8} aria-hidden /> {proses ? "Mengunduh…" : "Unduh gambar QRIS"}
      </button>
      <p className="text-center text-[13px] leading-[1.5] text-mocha-700">Buka aplikasi bank atau e-wallet, pilih Scan QRIS, lalu ambil gambar ini dari galeri. Di iPhone bisa juga tekan lama gambarnya, lalu Simpan ke Foto.</p>
    </div>
  );
}
