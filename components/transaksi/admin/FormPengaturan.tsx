"use client";
import { ArrowLeft, CalendarClock, ChevronRight, CreditCard, Palette, Phone, Timer, Truck, X, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { createPortal } from "react-dom";
import { useToast } from "@/components/admin/Toast";
import { simpanKontakAksi } from "@/app/admin/(panel)/pengaturan/aksi";
import type { PengaturanTransaksi, Tarif } from "@/lib/hitung/types";
import { inputAdmin, tombolUtama } from "./Dialog";
import { TabOngkir } from "./TabOngkir";
import { TabRekening } from "./TabRekening";
import "./d2.css";

const TAB = [["pembayaran", "Pembayaran"], ["kontak", "Kontak"], ["ongkir", "Ongkir"]] as const;
const kartu = "d-kaca p-5 lg:p-6";
const IKON: Record<string, LucideIcon> = { pembayaran: CreditCard, kontak: Phone, ongkir: Truck, booking: CalendarClock, penahanan: Timer, tampilan: Palette };

/** Pengaturan sebagai popup ala Claude: laptop = jendela dengan menu di kiri; HP = layar penuh, daftar menu lalu isi. */
export function FormPengaturan({ p, tarif, tabLain = [], popup = false }: { p: PengaturanTransaksi; tarif: Tarif[]; tabLain?: { id: string; label: string; isi: React.ReactNode }[]; popup?: boolean }) {
  const toast = useToast();
  const router = useRouter();
  // null = belum memilih: di HP tampil daftar menu, di laptop tampil Pembayaran.
  const [pilih, setPilih] = useState<string | null>(null);
  const tab = pilih ?? "pembayaran";
  const [proses, mulai] = useTransition();
  const simpan = (f: () => Promise<{ ok: boolean; error?: string }>) => mulai(async () => { const h = await f(); toast(h.ok ? "Tersimpan" : (h.error ?? "Gagal menyimpan"), !h.ok); });

  const [k, setK] = useState({ wa: p.wa, pesan_wa_default: p.pesan_wa_default, instagram: p.instagram ?? "", tiktok: p.tiktok ?? "" });

  // Popup di atas halaman asal: tutup = kembali. Dibuka langsung dari URL: tutup = ke Dashboard.
  const tutup = () => (popup ? router.back() : router.push("/admin"));
  const wadah = useSyncExternalStore(() => () => {}, () => document.querySelector("[data-adm-mode]"), () => null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") tutup(); };
    window.addEventListener("keydown", k);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = lama; };
  });
  if (!wadah) return null;
  const menu = [...TAB, ...tabLain.map((t) => [t.id, t.label] as const)];
  const tombolBulat = "d-baris flex h-11 w-11 shrink-0 items-center justify-center rounded-full";

  return createPortal(
    <div className="adm-isi anim-latar fixed inset-0 z-[35] flex items-center justify-center bg-[rgba(10,6,3,.55)] lg:p-8" onMouseDown={(e) => e.target === e.currentTarget && tutup()}>
      <div role="dialog" aria-modal="true" aria-label="Pengaturan" className="d-set anim-skala flex h-full w-full overflow-hidden lg:h-[min(720px,100%)] lg:max-w-[1000px] lg:rounded-[22px]">
        <div className={`${pilih === null ? "flex" : "hidden"} d-set-menu w-full flex-col overflow-y-auto p-4 lg:flex lg:w-[240px] lg:shrink-0 lg:p-3`}>
          <div className="mb-3 flex items-center gap-2">
            <button type="button" onClick={tutup} aria-label="Tutup pengaturan" className={tombolBulat}><X size={18} aria-hidden /></button>
            <h1 className="font-display text-2xl font-semibold">Pengaturan</h1>
          </div>
          <nav aria-label="Tab pengaturan" className="flex flex-col gap-1">
            {menu.map(([id, l]) => {
              const Ikon = IKON[id];
              return (
                <button key={id} type="button" onClick={() => setPilih(id)} aria-pressed={tab === id} className={`d-baris flex h-12 items-center gap-3 rounded-[12px] px-3 text-left text-[15px] lg:h-10 ${tab === id ? "lg:bg-[var(--d-hover)] lg:font-semibold" : ""}`}>
                  {Ikon && <Ikon size={18} strokeWidth={1.6} aria-hidden />} {l}
                  <ChevronRight size={18} className="ml-auto text-mocha-700 lg:hidden" aria-hidden />
                </button>
              );
            })}
          </nav>
        </div>
        <div className={`${pilih === null ? "hidden" : "flex"} min-w-0 flex-1 flex-col lg:flex`}>
          <div className="flex items-center gap-2 p-4 pb-0 lg:hidden">
            <button type="button" onClick={() => setPilih(null)} aria-label="Kembali ke menu pengaturan" className={tombolBulat}><ArrowLeft size={18} aria-hidden /></button>
            <p className="text-[15px] font-medium">{menu.find(([id]) => id === tab)?.[1]}</p>
          </div>
          <div key={tab} className="d-set-isi min-h-0 flex-1 overflow-y-auto px-5 pb-10 pt-4 lg:p-8">
            {tabLain.find((t) => t.id === tab)?.isi}

            {tab === "pembayaran" && <TabRekening awal={p.rekening_list} />}

            {tab === "kontak" && (
              <section className={`${kartu} mt-6 flex flex-col gap-4`}>
                <h2 className="font-display text-2xl font-semibold">Kontak</h2>
                <label className="flex flex-col gap-1.5 text-sm font-medium">Nomor WA toko<input className={inputAdmin} value={k.wa} inputMode="tel" onChange={(e) => setK({ ...k, wa: e.target.value })} /><span className="text-[13px] font-normal text-mocha-700">Tulis 08… atau 62…, disimpan sebagai 62…</span></label>
                <label className="flex flex-col gap-1.5 text-sm font-medium">Pesan pembuka WA<textarea rows={2} className="rounded-[18px] border border-sand bg-putih-hangat px-4 py-3 text-[15px]" value={k.pesan_wa_default} onChange={(e) => setK({ ...k, pesan_wa_default: e.target.value })} /></label>
                <label className="flex flex-col gap-1.5 text-sm font-medium">Link Instagram (opsional)<input className={inputAdmin} value={k.instagram} onChange={(e) => setK({ ...k, instagram: e.target.value })} placeholder="https://instagram.com/…" /></label>
                <label className="flex flex-col gap-1.5 text-sm font-medium">Link TikTok (opsional)<input className={inputAdmin} value={k.tiktok} onChange={(e) => setK({ ...k, tiktok: e.target.value })} /></label>
                <div><button type="button" disabled={proses} onClick={() => simpan(() => simpanKontakAksi(k))} className={`${tombolUtama} d-tombolEmas`}>Simpan</button></div>
              </section>
            )}

            {tab === "ongkir" && <TabOngkir tarif={tarif} mode={p.ongkir_mode} />}
          </div>
        </div>
      </div>
    </div>,
    wadah,
  );
}
