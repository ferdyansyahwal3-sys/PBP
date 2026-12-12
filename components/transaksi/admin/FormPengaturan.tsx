"use client";
import { Bell, CalendarClock, ChevronLeft, ChevronRight, CreditCard, ExternalLink, HardDrive, Palette, Phone, Smartphone, Timer, Truck, X, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { createPortal } from "react-dom";
import { useToast } from "@/components/admin/Toast";
import { tampilNomorWA } from "@/lib/format";
import { simpanKontakAksi } from "@/app/admin/(panel)/pengaturan/aksi";
import type { PengaturanTransaksi, Tarif } from "@/lib/hitung/types";
import { inputAdmin, tombolUtama } from "./Dialog";
import { TabOngkir } from "./TabOngkir";
import { TabRekening } from "./TabRekening";
import { Avatar, TabProfil } from "./TabProfil";
import type { Profil } from "@/lib/repo/pengaturan";
import "./d2.css";

const TAB = [["pembayaran", "Pembayaran"], ["kontak", "Kontak"], ["ongkir", "Ongkir"]] as const;
const kartu = "d-kaca p-5 lg:p-6";
const IKON: Record<string, LucideIcon> = { pembayaran: CreditCard, kontak: Phone, ongkir: Truck, booking: CalendarClock, penahanan: Timer, tampilan: Palette, penyimpanan: HardDrive, notifikasi: Bell, pasang: Smartphone };

/** Pengaturan sebagai popup ala Claude: laptop = jendela dengan menu di kiri; HP = layar penuh, daftar menu lalu isi. */
export function FormPengaturan({ profil, p, tarif, tabLain = [], popup = false }: { profil: Profil; p: PengaturanTransaksi; tarif: Tarif[]; tabLain?: { id: string; label: string; nilai?: string; isi: React.ReactNode }[]; popup?: boolean }) {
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
  const tombolBulat = "d-set-bulat flex h-12 w-12 shrink-0 items-center justify-center rounded-full lg:h-11 lg:w-11";
  const judul = tab === "profil" ? "Profil" : menu.find(([id]) => id === tab)?.[1];
  // HP: baris dikelompokkan dalam kartu, dengan nilai saat ini di kanan.
  const nilai: Record<string, string | undefined> = {
    pembayaran: `${p.rekening_list.filter((r) => !r.qris).length} rekening${p.rekening_list.some((r) => r.qris) ? " + QRIS" : ""}`,
    ongkir: p.ongkir_mode === "kelompok" ? "3 kelompok" : "Per pulau",
    ...Object.fromEntries(tabLain.map((t) => [t.id, t.nilai])),
  };
  const GRUP = [["Toko", ["pembayaran", "kontak", "ongkir"]], ["Aturan", ["booking", "penahanan"]], ["Aplikasi", ["tampilan", "notifikasi", "pasang", "penyimpanan"]]] as const;

  return createPortal(
    <div className="adm-isi anim-latar fixed inset-0 z-[35] flex items-end justify-center bg-[rgba(10,6,3,.7)] pt-[max(env(safe-area-inset-top),14px)] lg:items-center lg:p-8" onMouseDown={(e) => e.target === e.currentTarget && tutup()}>
      <div role="dialog" aria-modal="true" aria-label="Pengaturan" className="d-set anim-skala flex h-full w-full overflow-hidden rounded-t-[32px] lg:h-[min(720px,100%)] lg:max-w-[1000px] lg:rounded-[22px]">
        <div className={`${pilih === null ? "flex" : "hidden"} d-set-menu w-full flex-col overflow-y-auto p-4 lg:flex lg:w-[240px] lg:shrink-0 lg:p-3`}>
          <div className="relative mb-5 flex items-center justify-center gap-2 lg:mb-3 lg:justify-start">
            <button type="button" onClick={tutup} aria-label="Tutup pengaturan" className={`${tombolBulat} absolute left-0 lg:static`}><X size={22} strokeWidth={1.6} aria-hidden /></button>
            <h1 className="text-[18px] font-semibold leading-[48px] lg:font-display lg:text-2xl lg:leading-none">Pengaturan</h1>
          </div>

          <div className="flex flex-col gap-4 lg:hidden">
            <button type="button" onClick={() => setPilih("profil")} className="d-set-kartu flex items-center gap-3 p-4 text-left">
              <Avatar profil={profil} className="h-12 w-12 text-[17px]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[17px]">{profil.nama}</span>
                <span className="block truncate text-[14px] text-mocha-700">{profil.pemilik || tampilNomorWA(p.wa)} · Admin</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-mocha-700" aria-hidden />
            </button>
            <a href="/" target="_blank" className="d-set-kartu flex h-[60px] items-center gap-4 px-5 text-[17px]" style={{ color: "var(--d-emas)" }}>
              <ExternalLink size={22} strokeWidth={1.6} aria-hidden /> Lihat toko
            </a>
          </div>
          <nav aria-label="Menu pengaturan" className="lg:hidden">
            {GRUP.map(([nama, ids]) => (
              <div key={nama}>
                <h2 className="mb-2 mt-6 px-5 text-[15px] text-mocha-700">{nama}</h2>
                <ul className="d-set-kartu overflow-hidden">
                  {menu.filter(([id]) => (ids as readonly string[]).includes(id)).map(([id, l]) => {
                    const Ikon = IKON[id];
                    return (
                      <li key={id} className="d-set-baris">
                        <button type="button" onClick={() => setPilih(id)} className="d-baris flex w-full items-center gap-4 pl-5 text-left text-[17px]">
                          <Ikon size={22} strokeWidth={1.6} className="shrink-0 text-mocha-700" aria-hidden />
                          <span className="d-set-garis flex min-h-[60px] min-w-0 flex-1 items-center gap-2 pr-4">
                            <span className="whitespace-nowrap">{l}</span>
                            <span className="ml-auto truncate text-[15px] text-mocha-700">{nilai[id]}</span>
                            <ChevronRight size={18} className="shrink-0 text-mocha-700" aria-hidden />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <button type="button" onClick={() => setPilih("profil")} aria-pressed={tab === "profil"} className={`d-baris mb-2 hidden items-center gap-3 rounded-[12px] p-2 text-left lg:flex ${tab === "profil" ? "bg-[var(--d-hover)]" : ""}`}>
            <Avatar profil={profil} className="h-10 w-10 text-[15px]" />
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-semibold">{profil.nama}</span>
              <span className="block text-[12px] text-mocha-700">Atur profil</span>
            </span>
          </button>
          <nav aria-label="Tab pengaturan" className="hidden flex-col gap-1 lg:flex">
            {menu.map(([id, l]) => {
              const Ikon = IKON[id];
              return (
                <button key={id} type="button" onClick={() => setPilih(id)} aria-pressed={tab === id} className={`d-baris flex h-10 items-center gap-3 rounded-[12px] px-3 text-left text-[15px] ${tab === id ? "bg-[var(--d-hover)] font-semibold" : ""}`}>
                  <Ikon size={18} strokeWidth={1.6} aria-hidden /> {l}
                </button>
              );
            })}
          </nav>
        </div>
        <div className={`${pilih === null ? "hidden" : "flex"} min-w-0 flex-1 flex-col lg:flex`}>
          <div className="relative flex items-center justify-center p-4 pb-0 lg:hidden">
            <button type="button" onClick={() => setPilih(null)} aria-label="Kembali ke menu pengaturan" className={`${tombolBulat} absolute left-4 top-4`}><ChevronLeft size={24} strokeWidth={1.6} aria-hidden /></button>
            <p className="text-[18px] font-semibold leading-[48px]">{judul}</p>
          </div>
          <div key={tab} className="d-set-isi min-h-0 flex-1 overflow-y-auto px-5 pb-10 pt-4 lg:p-8">
            {tabLain.find((t) => t.id === tab)?.isi}

            {tab === "profil" && <TabProfil awal={profil} />}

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
