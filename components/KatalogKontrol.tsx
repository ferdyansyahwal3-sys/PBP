"use client";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { jumlahAktif, ke_query, RENTANG_HARGA, type FilterKatalog, type StatusFilter } from "@/lib/katalog";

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
          <div className="flex flex-wrap gap-2">
            <Pilih label="Jenis kelamin" nilai={filter.jk} onChange={(v) => kirim({ jk: v as FilterKatalog["jk"] })}>
              <option value="">Jenis kelamin</option>
              {JK.map((j) => <option key={j}>{j}</option>)}
            </Pilih>
            <Pilih label="Morph" nilai={filter.morph} onChange={(v) => kirim({ morph: v })}>
              <option value="">Morph</option>
              {morphList.map((m) => <option key={m}>{m}</option>)}
            </Pilih>
            <Pilih label="Harga" nilai={filter.harga} onChange={(v) => kirim({ harga: v })}>
              <option value="">Harga</option>
              {RENTANG_HARGA.map((r) => <option key={r.k} value={r.k}>{r.label}</option>)}
            </Pilih>
            <Pilih label="Urutkan" nilai={filter.urut} onChange={(v) => kirim({ urut: v as FilterKatalog["urut"] })}>
              {URUT.map((u) => <option key={u.k} value={u.k}>{u.label}</option>)}
            </Pilih>
          </div>
        </div>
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

      {lembar && (
        <div className="fixed inset-0 z-30 lg:hidden" role="dialog" aria-modal="true" aria-label="Filter">
          <button type="button" aria-label="Tutup filter" className="anim-latar absolute inset-0 bg-[rgba(85,55,20,.32)]" onClick={() => setLembar(false)} />
          <div className="anim-lembar absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-[32px] bg-krem px-5 pb-6 pt-3">
            <div className="mx-auto mb-4 h-1 w-10 rounded-pil bg-sand" aria-hidden />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Filter</h2>
              <button type="button" onClick={() => setLembar(false)} aria-label="Tutup" className="flex h-11 w-11 items-center justify-center rounded-pil border border-sand bg-putih-hangat"><X size={18} aria-hidden /></button>
            </div>
            <Grup judul="Jenis kelamin">
              {JK.map((j) => <Chip key={j} on={draft.jk === j} onClick={() => setDraft({ ...draft, jk: draft.jk === j ? "" : j })}>{j}</Chip>)}
            </Grup>
            <Grup judul="Rentang harga">
              {RENTANG_HARGA.map((r) => <Chip key={r.k} on={draft.harga === r.k} onClick={() => setDraft({ ...draft, harga: draft.harga === r.k ? "" : r.k })}>{r.label}</Chip>)}
            </Grup>
            <Grup judul="Morph">
              <div className="relative w-full">
                <select value={draft.morph} onChange={(e) => setDraft({ ...draft, morph: e.target.value })} aria-label="Morph" className={`${pilSelect} w-full`}>
                  <option value="">Semua morph</option>
                  {morphList.map((m) => <option key={m}>{m}</option>)}
                </select>
                <ChevronDown size={15} strokeWidth={1.6} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" aria-hidden />
              </div>
            </Grup>
            <div className="mt-6 flex gap-2.5">
              <button type="button" onClick={() => { kirim({ jk: "", morph: "", harga: "" }); setLembar(false); }} className="flex-1 rounded-pil border border-mocha-900 p-3.5 text-[15px] font-medium">Reset</button>
              <button type="button" onClick={() => { kirim({ jk: draft.jk, morph: draft.morph, harga: draft.harga }); setLembar(false); }} className="tombol-tekan flex-[1.4] rounded-pil p-3.5 text-[15px] font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Terapkan</button>
            </div>
          </div>
        </div>
      )}
    </>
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
