"use client";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { simpanKontakAksi } from "@/app/admin/(panel)/pengaturan/aksi";
import type { PengaturanTransaksi, Tarif } from "@/lib/hitung/types";
import { inputAdmin, tombolUtama } from "./Dialog";
import { TabOngkir } from "./TabOngkir";
import { TabRekening } from "./TabRekening";

const TAB = [["pembayaran", "Pembayaran"], ["kontak", "Kontak"], ["ongkir", "Ongkir"]] as const;
const bg = { background: "var(--g-tombol)" } as const;
const kartu = "rounded-[22px] border border-sand bg-putih-hangat p-5 lg:p-6";

/** Pengaturan minimal Fase 2: rekening, kontak, ongkir (tab lain dikerjakan kelompok G). */
export function FormPengaturan({ p, tarif, tabLain = [] }: { p: PengaturanTransaksi; tarif: Tarif[]; tabLain?: { id: string; label: string; isi: React.ReactNode }[] }) {
  const toast = useToast();
  const [tab, setTab] = useState<string>("pembayaran");
  const [proses, mulai] = useTransition();
  const simpan = (f: () => Promise<{ ok: boolean; error?: string }>) => mulai(async () => { const h = await f(); toast(h.ok ? "Tersimpan" : (h.error ?? "Gagal menyimpan"), !h.ok); });

  const [k, setK] = useState({ wa: p.wa, pesan_wa_default: p.pesan_wa_default, instagram: p.instagram ?? "", tiktok: p.tiktok ?? "" });

  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="font-display text-[36px] font-semibold leading-none">Pengaturan</h1>
      <nav aria-label="Tab pengaturan" className="noscroll mt-6 flex gap-6 overflow-x-auto border-b border-sand">
        {[...TAB, ...tabLain.map((t) => [t.id, t.label] as const)].map(([id, l]) => (
          <button key={id} type="button" onClick={() => setTab(id)} aria-pressed={tab === id} className={`-mb-px shrink-0 border-b-2 pb-3 pt-2 text-[15px] ${tab === id ? "border-mocha-900 font-medium" : "border-transparent text-mocha-700"}`}>{l}</button>
        ))}
      </nav>

      {tabLain.find((t) => t.id === tab)?.isi}

      {tab === "pembayaran" && <TabRekening awal={p.rekening_list} />}

      {tab === "kontak" && (
        <section className={`${kartu} mt-6 flex flex-col gap-4`}>
          <h2 className="font-display text-2xl font-semibold">Kontak</h2>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Nomor WA toko<input className={inputAdmin} value={k.wa} inputMode="tel" onChange={(e) => setK({ ...k, wa: e.target.value })} /><span className="text-[13px] font-normal text-mocha-700">Tulis 08… atau 62…, disimpan sebagai 62…</span></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Pesan pembuka WA<textarea rows={2} className="rounded-[18px] border border-sand bg-putih-hangat px-4 py-3 text-[15px]" value={k.pesan_wa_default} onChange={(e) => setK({ ...k, pesan_wa_default: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Link Instagram (opsional)<input className={inputAdmin} value={k.instagram} onChange={(e) => setK({ ...k, instagram: e.target.value })} placeholder="https://instagram.com/…" /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Link TikTok (opsional)<input className={inputAdmin} value={k.tiktok} onChange={(e) => setK({ ...k, tiktok: e.target.value })} /></label>
          <div><button type="button" disabled={proses} onClick={() => simpan(() => simpanKontakAksi(k))} className={tombolUtama} style={bg}>Simpan</button></div>
        </section>
      )}

      {tab === "ongkir" && <TabOngkir tarif={tarif} />}
    </div>
  );
}
