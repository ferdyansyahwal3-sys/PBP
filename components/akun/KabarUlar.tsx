"use client";
import { useState, useTransition } from "react";
import { aturEmailKabarAksi } from "@/app/notif-aksi";
import { TombolNotifHP } from "@/components/notif/TombolNotifHP";

/** Kartu di halaman Akun: kabar ular baru lewat email dan notifikasi HP. */
export function KabarUlar({ aktif, kunci }: { aktif: boolean; kunci: string | null }) {
  const [email, setEmail] = useState(aktif);
  const [proses, mulai] = useTransition();
  const ubah = (v: boolean) => {
    setEmail(v);
    mulai(async () => {
      const h = await aturEmailKabarAksi(v).catch(() => ({ ok: false }));
      if (!h.ok) setEmail(!v);
    });
  };
  return (
    <section aria-labelledby="judul-kabar" className="rounded-[22px] border border-sand bg-putih-hangat p-5">
      <h2 id="judul-kabar" className="font-display text-xl font-semibold">Kabar ular baru</h2>
      <label className="mt-3 flex min-h-11 items-center justify-between gap-4 text-[15px]">
        <span>Email saat ada ular baru</span>
        <input type="checkbox" role="switch" checked={email} disabled={proses} onChange={(e) => ubah(e.target.checked)} className="size-5 shrink-0 accent-[var(--color-mocha-900)]" />
      </label>
      <p className="mb-3 text-[13px] text-mocha-700">Email nota pesanan tetap dikirim.</p>
      {kunci && <TombolNotifHP jenis="pembeli" kunci={kunci} />}
    </section>
  );
}
