"use client";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { simpanPenahananAksi } from "@/app/admin/(panel)/pengaturan/aksi-umum";
import { tombolUtama } from "@/components/transaksi/admin/Dialog";

/** Tab Penahanan: lama ular ditahan menunggu bukti bayar (PRD §5.2). */
export function TabPenahanan({ awal }: { awal: number }) {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [jam, setJam] = useState(String(awal));
  const n = Number(jam || 0);
  return (
    <section className="mt-6 flex flex-col gap-4 rounded-[22px] border border-sand bg-putih-hangat p-5 lg:p-6">
      <div>
        <h2 className="font-display text-2xl font-semibold">Penahanan</h2>
        <p className="mt-1 text-[15px] text-mocha-700">Berlaku untuk transaksi baru. Ular ditahan untuk pembeli selama waktu ini sambil menunggu bukti bayar. Hitung mundur berhenti begitu bukti diunggah; bila bukti ditolak, pembeli diberi waktu 24 jam lagi.</p>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-medium">Lama tahan (jam)
        <input className="h-[46px] w-full max-w-[200px] rounded-pil border border-sand bg-putih-hangat px-4 text-[15px]" inputMode="numeric" value={jam} onChange={(e) => setJam(e.target.value.replace(/\D/g, ""))} />
        <span className="text-[13px] font-normal text-mocha-700">{n >= 24 && n % 24 === 0 ? `${n / 24} hari` : `${n} jam`}. Boleh 1–168 jam.</span>
      </label>
      <div><button type="button" disabled={proses} onClick={() => mulai(async () => { const h = await simpanPenahananAksi({ tahan_jam: n }); toast(h.ok ? "Tersimpan" : h.error, !h.ok); })} className={tombolUtama} style={{ background: "var(--g-tombol)" }}>Simpan</button></div>
    </section>
  );
}
