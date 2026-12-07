"use client";
import { Mail } from "lucide-react";
import { useState, useTransition } from "react";
import { kirimUlangNotaAksi } from "./aksi";

export function TombolKirim({ orderId, pernah }: { orderId: string; pernah: boolean }) {
  const [proses, mulai] = useTransition();
  const [pesan, setPesan] = useState<{ teks: string; gagal: boolean } | null>(null);
  const kirim = () =>
    mulai(async () => {
      setPesan(null);
      const h = await kirimUlangNotaAksi(orderId);
      setPesan(h.ok ? { teks: `Nota terkirim ke ${h.ke}`, gagal: false } : { teks: h.error, gagal: true });
    });
  return (
    <div className="mt-3">
      <button type="button" onClick={kirim} disabled={proses} className="d-tombolSub tombol-tekan inline-flex min-h-[44px] items-center gap-2 rounded-pil px-5 text-[14px] font-medium disabled:opacity-60">
        <Mail size={16} strokeWidth={1.8} aria-hidden /> {proses ? "Mengirim…" : pernah ? "Kirim ulang nota" : "Kirim nota"}
      </button>
      <p role="status" className={`mt-2 text-[13.5px] ${pesan?.gagal ? "text-bata" : "text-mocha-700"}`}>{pesan?.teks}</p>
    </div>
  );
}
