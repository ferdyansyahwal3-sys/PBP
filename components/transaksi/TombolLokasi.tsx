"use client";
import { Loader2, MapPin } from "lucide-react";
import { useState } from "react";

export interface HasilLokasi { alamat: string; kota: string; kode_pos: string; provinsi: string | null }

/**
 * "Pakai lokasi saya" (PRD §5.10). Koordinat hanya dikirim ke /api/lokasi untuk dicari alamatnya, tidak disimpan.
 * Gagal/ditolak → pesan ramah, form tetap diisi manual.
 */
export function TombolLokasi({ onHasil }: { onHasil: (h: HasilLokasi) => void }) {
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState<{ teks: string; galat: boolean } | null>(null);

  function ambil() {
    setPesan(null);
    if (!navigator.geolocation) return setPesan({ teks: "Lokasi tidak bisa dibaca, isi manual saja.", galat: true });
    setProses(true);
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        try {
          const r = await fetch(`/api/lokasi?lat=${p.coords.latitude}&lon=${p.coords.longitude}`);
          const j = await r.json();
          if (!r.ok || !j.ok) throw new Error(j.error);
          onHasil(j);
          setPesan({ teks: "Cek dulu alamatnya, lalu tambahkan nomor rumah atau patokan.", galat: false });
        } catch (e) {
          setPesan({ teks: (e as Error).message || "Lokasi tidak bisa dibaca, isi manual saja.", galat: true });
        } finally { setProses(false); }
      },
      () => { setProses(false); setPesan({ teks: "Izin lokasi ditolak atau GPS mati. Isi manual saja.", galat: true }); },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 },
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={ambil} disabled={proses} className="tombol-tekan inline-flex h-11 items-center gap-2 self-start rounded-pil border border-mocha-900 px-5 text-sm font-medium disabled:opacity-60">
        {proses ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <MapPin size={16} strokeWidth={1.6} aria-hidden />} {proses ? "Mencari lokasi…" : "Pakai lokasi saya"}
      </button>
      {pesan && <p role="status" className={`text-[13px] ${pesan.galat ? "text-bata" : "text-mocha-700"}`}>{pesan.teks}</p>}
    </div>
  );
}
