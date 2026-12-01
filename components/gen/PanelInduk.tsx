"use client";
import { Info, Search, TriangleAlert, X } from "lucide-react";
import Image from "next/image";
import { useId, useMemo, useRef, useState } from "react";
import { FOTO_GEN } from "@/lib/gen/foto";
import { bentukTersedia, LABEL_BENTUK, labelTipe } from "@/lib/gen/hitung";
import type { Bentuk, Gen, Pilihan } from "@/lib/gen/tipe";

interface Props {
  judul: string;
  genes: Gen[];
  pilihan: Pilihan[];
  onUbah: (p: Pilihan[]) => void;
}

const nrm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
const MAKS_GEN = 6;

/** Penanda tingkat data. Tidak pernah hanya warna: selalu ikon + teks. */
function Tanda({ g }: { g: Gen }) {
  if (!g.tipePasti)
    return (
      <span className="inline-flex items-center gap-1 rounded-pil border border-karamel px-2.5 py-0.5 text-xs font-medium text-karamel">
        <Info size={13} strokeWidth={1.6} aria-hidden /> Data belum pasti
      </span>
    );
  if (g.tipeStatus !== "terverifikasi")
    return <span className="rounded-pil border border-sand px-2.5 py-0.5 text-xs text-mocha-700">Belum terverifikasi</span>;
  return null;
}

function BarisGen({ g, p, onBentuk, onHapus }: { g: Gen; p: Pilihan; onBentuk: (b: Bentuk) => void; onHapus: () => void }) {
  const bentuk = bentukTersedia(g);
  const foto = FOTO_GEN[g.nama];
  return (
    <li className="overflow-hidden rounded-[18px] border border-sand bg-krem">
      {foto && (
        <figure className="relative m-0 aspect-[4/3] w-full bg-linen">
          <Image
            src={foto.src}
            alt={`Contoh morph ${g.nama}`}
            fill
            sizes="(min-width: 1024px) 520px, (min-width: 640px) 600px, 92vw"
            className="object-cover object-[50%_55%]"
          />
        </figure>
      )}
      <div className="p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-base font-medium leading-tight text-mocha-900">{g.nama}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[13px] text-mocha-700">{labelTipe(g)}</span>
            <Tanda g={g} />
          </div>
          {foto && (
            <p className="mt-1.5 text-[11px] leading-[1.4] text-mocha-700">
              {foto.kredit ? `Foto: ${foto.kredit.pencipta}, ${foto.kredit.lisensi}. ` : ""}Contoh satu individu, bukan jaminan tampilan anak.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onHapus}
          aria-label={`Hapus ${g.nama}`}
          className="tombol-tekan -mr-1.5 -mt-1.5 grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full text-mocha-700 hover:text-mocha-900"
        >
          <X size={20} strokeWidth={1.6} aria-hidden />
        </button>
      </div>

      {g.tipePasti ? (
        <div role="group" aria-label={`Bentuk ${g.nama}`} className="mt-3 flex flex-wrap gap-2">
          {bentuk.map((b) => {
            const aktif = p.bentuk === b;
            return (
              <button
                key={b}
                type="button"
                aria-pressed={aktif}
                onClick={() => onBentuk(b)}
                className={`tombol-tekan min-h-[44px] cursor-pointer rounded-pil border px-4 py-2 text-[15px] transition-colors duration-150 ${
                  aktif ? "border-mocha-900 font-medium text-krem" : "border-sand bg-putih-hangat text-mocha-900 hover:border-mocha-700"
                }`}
                style={aktif ? { background: "var(--g-tombol)" } : undefined}
              >
                {LABEL_BENTUK[b]}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mt-3 text-sm leading-[1.55] text-mocha-700">
          Cara gen ini diwariskan belum diketahui di data, jadi tidak ikut dihitung dan peluangnya tidak ditebak.
        </p>
      )}

      <Catatan g={g} bentuk={p.bentuk} />
      </div>
    </li>
  );
}

function Catatan({ g, bentuk }: { g: Gen; bentuk: Bentuk }) {
  const baris: { teks: string; bahaya?: boolean }[] = [];
  if (g.lethal === true) baris.push({ teks: "Bentuk super gen ini letal.", bahaya: true });
  if (g.masalahKesehatan) baris.push({ teks: g.masalahKesehatan, bahaya: bentuk === "super" });
  if (g.catatanRisiko) baris.push({ teks: g.catatanRisiko, bahaya: true });
  if (g.samaDengan) baris.push({ teks: `Dihitung sama dengan ${g.samaDengan}.` });
  for (const k of g.konflik) baris.push({ teks: k });
  if (!baris.length) return null;
  return (
    <ul className="mt-3 space-y-1.5">
      {baris.map((b) => (
        <li key={b.teks} className={`flex items-start gap-2 text-[13px] leading-[1.5] ${b.bahaya ? "text-bata" : "text-mocha-700"}`}>
          {b.bahaya ? <TriangleAlert size={15} strokeWidth={1.6} className="mt-[2px] shrink-0" aria-hidden /> : <Info size={15} strokeWidth={1.6} className="mt-[2px] shrink-0" aria-hidden />}
          <span>{b.teks}</span>
        </li>
      ))}
    </ul>
  );
}

/** Satu panel induk: cari gen, pilih bentuknya. Tanpa pilihan = Normal. */
export function PanelInduk({ judul, genes, pilihan, onUbah }: Props) {
  const id = useId();
  const [q, setQ] = useState("");
  const [buka, setBuka] = useState(false);
  const [aktif, setAktif] = useState(0);
  const wadah = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const peta = useMemo(() => new Map(genes.map((g) => [g.nama, g])), [genes]);

  const terpakai = useMemo(() => new Set(pilihan.map((p) => peta.get(p.gen)?.samaDengan ?? p.gen)), [pilihan, peta]);
  const hasil = useMemo(() => {
    const k = nrm(q);
    const cocok = genes.filter((g) => !terpakai.has(g.samaDengan ?? g.nama));
    if (!k) return cocok;
    const skor = (g: Gen) => {
      const n = nrm(g.nama);
      if (n === k) return 0;
      if (n.startsWith(k)) return 1;
      if (n.includes(k)) return 2;
      if (g.alias.some((a) => nrm(a).includes(k))) return 3;
      return 9;
    };
    return cocok.filter((g) => skor(g) < 9).sort((a, b) => skor(a) - skor(b) || a.nama.localeCompare(b.nama, "id"));
  }, [q, genes, terpakai]);

  const penuh = pilihan.length >= MAKS_GEN;
  const tambah = (g: Gen) => {
    onUbah([...pilihan, { gen: g.nama, bentuk: "visual" }]);
    setQ("");
    setAktif(0);
    setBuka(false);
    input.current?.focus();
  };
  const aliasCocok = (g: Gen) => {
    const k = nrm(q);
    return k && !nrm(g.nama).includes(k) ? g.alias.find((a) => nrm(a).includes(k)) : undefined;
  };

  const tombol = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setBuka(true); setAktif((a) => Math.min(a + 1, hasil.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAktif((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && buka && hasil[aktif]) { e.preventDefault(); tambah(hasil[aktif]); }
    else if (e.key === "Escape") setBuka(false);
  };

  return (
    <section aria-labelledby={`${id}-j`} className="rounded-[22px] border border-sand bg-putih-hangat p-5 lg:p-6">
      <h2 id={`${id}-j`} className="font-display text-2xl font-semibold leading-none">{judul}</h2>

      {pilihan.length === 0 ? (
        <p className="mt-4 rounded-[18px] border border-dashed border-taupe px-4 py-3.5 text-[15px] text-mocha-700">
          Belum ada gen dipilih, jadi dihitung sebagai <span className="font-medium text-mocha-900">Normal</span>.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {pilihan.map((p, i) => {
            const g = peta.get(p.gen);
            return g ? (
              <BarisGen
                key={p.gen}
                g={g}
                p={p}
                onBentuk={(b) => onUbah(pilihan.map((x, j) => (j === i ? { ...x, bentuk: b } : x)))}
                onHapus={() => onUbah(pilihan.filter((_, j) => j !== i))}
              />
            ) : null;
          })}
        </ul>
      )}

      <div
        ref={wadah}
        className="relative mt-4"
        onBlur={(e) => { if (!wadah.current?.contains(e.relatedTarget as Node)) setBuka(false); }}
      >
        <label htmlFor={`${id}-cari`} className="mb-1.5 block text-sm font-medium">
          {penuh ? `Maksimal ${MAKS_GEN} gen per induk` : "Tambah gen"}
        </label>
        <div className="relative">
          <Search size={20} strokeWidth={1.6} className="pointer-events-none absolute left-[18px] top-1/2 -translate-y-1/2 text-mocha-700" aria-hidden />
          <input
            ref={input}
            id={`${id}-cari`}
            type="text"
            role="combobox"
            aria-expanded={buka && !penuh}
            aria-controls={`${id}-daftar`}
            aria-autocomplete="list"
            aria-activedescendant={buka && hasil[aktif] ? `${id}-o${aktif}` : undefined}
            autoComplete="off"
            disabled={penuh}
            placeholder="Cari gen, mis. Pastel atau Banana"
            value={q}
            onChange={(e) => { setQ(e.target.value); setAktif(0); setBuka(true); }}
            onFocus={() => setBuka(true)}
            onKeyDown={tombol}
            className="h-[50px] w-full rounded-pil border border-sand bg-putih-hangat pl-12 pr-5 text-[15px] text-mocha-900 disabled:opacity-60"
          />
        </div>

        {buka && !penuh && (
          <ul
            id={`${id}-daftar`}
            role="listbox"
            aria-label={`Daftar gen ${judul.toLowerCase()}`}
            className="absolute left-0 right-0 z-30 mt-2 max-h-[280px] overflow-auto rounded-[22px] border border-sand bg-putih-hangat p-2"
            style={{ boxShadow: "var(--shadow-kapsul)" }}
          >
            {hasil.length === 0 && <li className="px-4 py-3 text-[15px] text-mocha-700">Gen tidak ditemukan di data.</li>}
            {hasil.map((g, i) => (
              <li
                key={g.nama}
                id={`${id}-o${i}`}
                role="option"
                aria-selected={i === aktif}
                onMouseEnter={() => setAktif(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => tambah(g)}
                className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-[14px] px-4 py-2 text-[15px] ${i === aktif ? "bg-krem" : ""}`}
              >
                <span className="min-w-0">
                  <span className="font-medium">{g.nama}</span>
                  {aliasCocok(g) && <span className="block text-[13px] text-mocha-700">sama morph: {aliasCocok(g)}</span>}
                </span>
                <span className="shrink-0 text-[13px] text-mocha-700">{g.tipePasti ? labelTipe(g) : "Data belum pasti"}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
