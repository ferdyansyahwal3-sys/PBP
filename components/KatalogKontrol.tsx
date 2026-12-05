"use client";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { bakukanHarga, jumlahAktif, ke_query, labelHarga, RENTANG_HARGA, type FilterKatalog, type StatusFilter } from "@/lib/katalog";

interface Props {
  filter: FilterKatalog;
  morphList: string[];
  jumlah: Record<StatusFilter, number>;
  tampil: number;
  cocok: number;
}

const STATUS: { k: StatusFilter; label: string }[] = [
  { k: "semua", label: "Semua" },
  { k: "ready", label: "Ready" },
  { k: "po", label: "PO" },
  { k: "dibooking", label: "Dibooking" },
  { k: "sold", label: "Sold" },
];
const URUT = [
  { k: "terbaru", label: "Terbaru" },
  { k: "termurah", label: "Harga termurah" },
  { k: "termahal", label: "Harga termahal" },
];
const JK = ["Jantan", "Betina", "Belum diketahui"] as const;

const pilSelect =
  "appearance-none rounded-pil border border-sand bg-putih-hangat py-2.5 pl-[18px] pr-10 text-[15px] text-mocha-900";

function Pilih({ label, nilai, onChange, children }: { label: string; nilai: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{label}</span>
      <select value={nilai} onChange={(e) => onChange(e.target.value)} className={pilSelect}>
        {children}
      </select>
      <ChevronDown size={15} strokeWidth={1.6} className="pointer-events-none absolute right-4" aria-hidden />
    </label>
  );
}

/** Kontrol katalog: semua state hidup di URL (bisa dibagikan, aman untuk tombol back). */
export function KatalogKontrol({ filter, morphList, jumlah, tampil, cocok }: Props) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [, mulai] = useTransition();
  const [q, setQ] = useState(filter.q);
  const [qLama, setQLama] = useState(filter.q);
  if (qLama !== filter.q) { setQLama(filter.q); setQ(filter.q); } // URL berubah (tombol back): ikutkan kolom cari
  const [lembar, setLembar] = useState(false);
  const [draft, setDraft] = useState(filter);
  const inputHP = useRef<HTMLInputElement>(null);
  const inputD = useRef<HTMLInputElement>(null);

  const kirim = (f: Partial<FilterKatalog>) => mulai(() => router.replace(`${path}${ke_query({ ...filter, n: 0, ...f })}`, { scroll: false }));

  // kata cari: tunda 300ms supaya tidak memuat ulang di tiap ketukan
  useEffect(() => {
    if (q === filter.q) return;
    const t = setTimeout(() => kirim({ q: q.trim() }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  useEffect(() => {
    if (sp.get("fokus") === "cari") (window.innerWidth >= 1024 ? inputD : inputHP).current?.focus();
  }, [sp]);
  useEffect(() => {
    if (!lembar) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setLembar(false);
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [lembar]);

  const aktif = jumlahAktif(filter);
  const [draftMin = "", draftMaks = ""] = draft.harga.split("-");
  const setHarga = (min: string, maks: string) => setDraft({ ...draft, harga: min || maks ? `${min}-${maks}` : "" });
  const terapkan = () => { kirim({ jk: draft.jk, morph: draft.morph, harga: bakukanHarga(draft.harga), urut: draft.urut }); setLembar(false); };
  const aktifChip =
    aktif === 0 ? null : (
      <div className="flex flex-wrap items-center gap-2" aria-label="Filter aktif">
        {([["jk", filter.jk], ["morph", filter.morph], ["harga", labelHarga(filter.harga)]] as const).filter(([, v]) => v).map(([k, v]) => (
          <button key={k} type="button" onClick={() => kirim({ [k]: "" })} aria-label={`Hapus filter ${v}`} className="flex items-center gap-1.5 rounded-pil border border-mocha-900 bg-putih-hangat py-1.5 pl-3.5 pr-2.5 text-[13px]">
            {v} <X size={14} strokeWidth={1.8} aria-hidden />
          </button>
        ))}
        <button type="button" onClick={() => kirim({ jk: "", morph: "", harga: "" })} className="tautan px-1 text-[13px] text-mocha-700">Hapus semua</button>
      </div>
    );
  const kolomCari = (ref: React.RefObject<HTMLInputElement | null>) => (
    <div className="relative">
      <Search size={20} strokeWidth={1.6} className="absolute left-[18px] top-1/2 -translate-y-1/2 text-mocha-700" aria-hidden />
      <input
        ref={ref}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Cari ular"
        aria-label="Cari nama atau morph"
        className="h-[50px] w-full rounded-pil border border-sand bg-putih-hangat pl-12 pr-5 text-[15px] text-mocha-900"
      />
    </div>
  );

  return (
    <>
      {/* ——— DESKTOP ——— */}
      <div className="hidden lg:block">
        <div className="flex flex-wrap items-end justify-between gap-6 pb-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-[3px] text-mocha-700">Koleksi</p>
            <h1 className="mt-2 font-display text-[64px] font-medium leading-[.95] tracking-[-0.5px]">Katalog</h1>
          </div>
          <div className="w-[360px] max-w-full">{kolomCari(inputD)}</div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-9">
          <div role="group" aria-label="Status" className="flex flex-wrap gap-2">
            {STATUS.map(({ k, label }) => {
              const on = filter.status === k;
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={on}
                  onClick={() => kirim({ status: k })}
                  className={`rounded-pil border px-5 py-2.5 text-[15px] transition-colors duration-150 ${
                    on ? "border-mocha-900 font-medium text-krem" : "border-sand bg-putih-hangat text-mocha-900"
                  }`}
                  style={on ? { background: "var(--g-tombol)" } : undefined}
                >
                  {label} <span className={on ? "text-linen" : "text-mocha-700"}>{jumlah[k]}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => { setDraft(filter); setLembar(true); }} className="tombol-tekan relative flex items-center gap-2 rounded-pil border border-sand bg-putih-hangat px-5 py-2.5 text-[15px]">
              <SlidersHorizontal size={17} strokeWidth={1.6} aria-hidden /> Filter
              {aktif > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-pil bg-mocha-900 px-1 text-[11px] font-semibold text-krem">{aktif}</span>}
            </button>
            <Pilih label="Urutkan" nilai={filter.urut} onChange={(v) => kirim({ urut: v as FilterKatalog["urut"] })}>
              {URUT.map((u) => <option key={u.k} value={u.k}>{u.label}</option>)}
            </Pilih>
          </div>
        </div>
        {aktifChip && <div className="pb-6">{aktifChip}</div>}
      </div>

      {/* ——— HP ——— */}
      <div className="lg:hidden">
        <div className="flex items-baseline justify-between">
          <h1 className="font-display text-[44px] font-medium leading-[.95]">Katalog</h1>
          <span className="text-sm text-mocha-700">{jumlah.semua} ular</span>
        </div>
        <div className="mt-6 flex gap-2.5">
          <div className="flex-1">{kolomCari(inputHP)}</div>
          <button
            type="button"
            onClick={() => { setDraft(filter); setLembar(true); }}
            aria-label={aktif ? `Filter, ${aktif} aktif` : "Filter"}
            className="tombol-tekan relative flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-pil text-krem"
            style={{ background: "var(--g-tombol)" }}
          >
            <SlidersHorizontal size={20} strokeWidth={1.6} aria-hidden />
            {aktif > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-pil border border-mocha-900 bg-krem px-1 text-[11px] font-semibold text-mocha-900">{aktif}</span>
            )}
          </button>
        </div>
        <nav aria-label="Status" className="noscroll -mx-5 mt-5 flex gap-6 overflow-x-auto border-b border-sand px-5">
          {STATUS.map(({ k, label }) => {
            const on = filter.status === k;
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => kirim({ status: k })}
                className={`-mb-px shrink-0 pb-3 pt-2.5 text-[15px] ${on ? "border-b-2 border-mocha-900 font-medium text-mocha-900" : "text-mocha-700"}`}
              >
                {label} <span className="text-xs">{jumlah[k]}</span>
              </button>
            );
          })}
        </nav>
        <div className="mt-3">{aktifChip}</div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-mocha-700">Menampilkan {tampil} dari {cocok}</span>
          <label className="relative inline-flex items-center gap-1 font-medium text-mocha-900">
            <span className="sr-only">Urutkan</span>
            <select value={filter.urut} onChange={(e) => kirim({ urut: e.target.value as FilterKatalog["urut"] })} className="appearance-none bg-transparent pr-5 text-sm font-medium">
              {URUT.map((u) => <option key={u.k} value={u.k}>{u.label}</option>)}
            </select>
            <ChevronDown size={14} strokeWidth={1.8} className="pointer-events-none absolute right-0" aria-hidden />
          </label>
        </div>
      </div>

      {/* portal ke body: wadah latar memakai `isolate`, tanpa portal panel tertimpa nav bawah HP */}
      {lembar && createPortal(
        <div className="fixed inset-0 z-30 flex items-end justify-center lg:items-center lg:p-6" role="dialog" aria-modal="true" aria-label="Filter">
          <button type="button" aria-label="Tutup filter" className="anim-latar absolute inset-0 bg-[rgba(85,55,20,.32)]" onClick={() => setLembar(false)} />
          <div className="anim-lembar relative flex max-h-[88vh] w-full flex-col rounded-t-[32px] bg-krem lg:max-w-[520px] lg:rounded-[32px] lg:shadow-kaca">
            <div className="shrink-0 px-5 pb-2 pt-3 lg:px-7 lg:pt-6">
              <div className="mx-auto mb-3 h-1 w-10 rounded-pil bg-sand lg:hidden" aria-hidden />
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[28px] font-semibold leading-none">Filter</h2>
                <button type="button" onClick={() => setLembar(false)} aria-label="Tutup" className="flex h-11 w-11 items-center justify-center rounded-pil border border-sand bg-putih-hangat"><X size={18} aria-hidden /></button>
              </div>
            </div>
            <div className="overflow-y-auto overscroll-contain px-5 pb-4 lg:px-7">
              <Grup judul="Rentang harga">
                <div className="flex w-full items-end gap-2.5">
                  <IsiHarga label="Harga minimum" contoh="Min" nilai={draftMin} onChange={(v) => setHarga(v, draftMaks)} onEnter={terapkan} />
                  <span className="pb-3 text-mocha-700" aria-hidden>–</span>
                  <IsiHarga label="Harga maksimum" contoh="Maks" nilai={draftMaks} onChange={(v) => setHarga(draftMin, v)} onEnter={terapkan} />
                </div>
                {RENTANG_HARGA.map((r) => <Chip key={r.k} on={draft.harga === r.k} onClick={() => setDraft({ ...draft, harga: draft.harga === r.k ? "" : r.k })}>{r.label}</Chip>)}
              </Grup>
              <Grup judul="Jenis kelamin">
                {JK.map((j) => <Chip key={j} on={draft.jk === j} onClick={() => setDraft({ ...draft, jk: draft.jk === j ? "" : j })}>{j}</Chip>)}
              </Grup>
              <Grup judul="Morph">
                {morphList.map((m) => <Chip key={m} on={draft.morph === m} onClick={() => setDraft({ ...draft, morph: draft.morph === m ? "" : m })}>{m}</Chip>)}
              </Grup>
              <Grup judul="Urutkan">
                {URUT.map((u) => <Chip key={u.k} on={draft.urut === u.k} onClick={() => setDraft({ ...draft, urut: u.k as FilterKatalog["urut"] })}>{u.label}</Chip>)}
              </Grup>
            </div>
            <div className="flex shrink-0 gap-2.5 border-t border-sand px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-4 lg:px-7 lg:pb-6">
              <button type="button" onClick={() => { kirim({ jk: "", morph: "", harga: "", urut: "terbaru" }); setLembar(false); }} className="flex-1 rounded-pil border border-mocha-900 p-3.5 text-[15px] font-medium">Reset</button>
              <button type="button" onClick={terapkan} className="tombol-tekan flex-[1.4] rounded-pil p-3.5 text-[15px] font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Terapkan</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

function IsiHarga({ label, contoh, nilai, onChange, onEnter }: { label: string; contoh: string; nilai: string; onChange: (v: string) => void; onEnter: () => void }) {
  return (
    <label className="relative flex min-w-0 flex-1 items-center">
      <span className="sr-only">{label}</span>
      <span className="pointer-events-none absolute left-4 text-[15px] text-mocha-700" aria-hidden>Rp</span>
      <input
        inputMode="numeric"
        autoComplete="off"
        placeholder={contoh}
        value={nilai ? Number(nilai).toLocaleString("id-ID") : ""}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 12))}
        onKeyDown={(e) => e.key === "Enter" && onEnter()}
        className="h-12 w-full rounded-pil border border-sand bg-putih-hangat pl-11 pr-4 text-base text-mocha-900"
      />
    </label>
  );
}

function Grup({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-5">
      <legend className="mb-2.5 text-sm font-medium">{judul}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-pil border px-[18px] py-2.5 text-[15px] ${on ? "border-mocha-900 font-medium text-krem" : "border-sand bg-putih-hangat text-mocha-900"}`}
      style={on ? { background: "var(--g-tombol)" } : undefined}
    >
      {children}
    </button>
  );
}
