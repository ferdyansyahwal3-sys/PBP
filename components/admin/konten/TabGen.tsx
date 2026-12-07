"use client";
import { FlaskConical, Pencil, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { hapusAturanAksi, hapusGenAksi, simpanAturanAksi, simpanGenAksi } from "@/app/admin/(panel)/konten/aksi";
import { inputAdmin } from "@/components/transaksi/admin/Dialog";
import type { AturanPasangan, DataGen, Gen, TingkatRisiko, TipePewarisan } from "@/lib/gen/tipe";
import { Hapus, Isian, kartu, tombolEmas, tombolSub, useSimpan } from "./bersama";

const TIPE: [TipePewarisan, string][] = [
  ["recessive", "Resesif"], ["incomplete-dominant", "Incomplete dominant"], ["codominant", "Ko-dominan"], ["dominant", "Dominan"], ["tidak diketahui", "Tidak diketahui"], ["other", "Lainnya"],
];
const labelTipe = (t: string) => TIPE.find(([v]) => v === t)?.[1] ?? t;
const select = `${inputAdmin} font-normal`;

function FormGen({ gen, kompleks, tutup }: { gen: Gen | null; kompleks: string[]; tutup: () => void }) {
  const [f, setF] = useState({
    nama: gen?.nama ?? "", tipe: gen?.tipe ?? ("recessive" as TipePewarisan), kompleks: gen?.kompleks ?? "", superNama: gen?.superNama ?? "",
    lethal: gen?.lethal === true ? "ya" : gen?.lethal === false ? "tidak" : "?", risiko: gen?.catatanRisiko ?? gen?.masalahKesehatan ?? "",
    sumber: gen?.sumber.join("\n") ?? "",
  });
  const { proses, simpan } = useSimpan();
  const isi = (k: "nama" | "kompleks" | "superNama" | "risiko" | "sumber") => ({ nilai: f[k], onUbah: (v: string) => setF((x) => ({ ...x, [k]: v })) });
  const kirim = () =>
    simpan(() => simpanGenAksi({ ...f, lethal: f.lethal === "ya" ? true : f.lethal === "tidak" ? false : null, sumber: f.sumber.split("\n").map((s) => s.trim()).filter(Boolean) }, gen?.nama ?? null), tutup);
  return (
    <div className="d-sub mt-3 flex flex-col gap-3 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Isian label="Nama" {...isi("nama")} maks={60} />
        <label className="flex flex-col gap-1.5 text-sm font-medium">Tipe pewarisan
          <select className={select} value={f.tipe} onChange={(e) => setF((x) => ({ ...x, tipe: e.target.value as TipePewarisan }))}>{TIPE.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">Kompleks alel
          <input list="kompleks-alel" className={select} maxLength={60} value={f.kompleks} onChange={(e) => setF((x) => ({ ...x, kompleks: e.target.value }))} />
          <datalist id="kompleks-alel">{kompleks.map((k) => <option key={k} value={k} />)}</datalist>
        </label>
        <Isian label="Nama bentuk super" {...isi("superNama")} maks={120} />
        <label className="flex flex-col gap-1.5 text-sm font-medium">Lethal
          <select className={select} value={f.lethal} onChange={(e) => setF((x) => ({ ...x, lethal: e.target.value }))}><option value="?">Tidak diketahui</option><option value="ya">Ya</option><option value="tidak">Tidak</option></select>
        </label>
      </div>
      <Isian label="Catatan risiko" {...isi("risiko")} baris={2} maks={600} />
      <Isian label="Sumber" {...isi("sumber")} baris={2} hint="Satu sumber per baris." />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={proses} onClick={kirim} className={tombolEmas}>Simpan gen</button>
        <button type="button" onClick={tutup} className={tombolSub}>Batal</button>
        {gen && <span className="ml-auto"><Hapus apa={`gen ${gen.nama}`} onYa={() => simpan(() => hapusGenAksi(gen.nama), tutup)} /></span>}
      </div>
    </div>
  );
}

function FormAturan({ aturan, genes, tutup }: { aturan: AturanPasangan | null; genes: Gen[]; tutup: () => void }) {
  const [f, setF] = useState({ a: aturan?.a ?? "", b: aturan?.b ?? "", nama: aturan?.nama ?? "", tingkat: aturan?.risiko?.tingkat ?? "", efek: aturan?.risiko?.efek ?? "", catatan: aturan?.catatan ?? "" });
  const { proses, simpan } = useSimpan();
  const lama = aturan ? { a: aturan.a, b: aturan.b } : null;
  const isi = (k: "nama" | "efek" | "catatan") => ({ nilai: f[k], onUbah: (v: string) => setF((x) => ({ ...x, [k]: v })) });
  const pilih = (k: "a" | "b", label: string) => (
    <label className="flex flex-col gap-1.5 text-sm font-medium">{label}
      <select className={select} value={f[k]} onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))}><option value="">Pilih gen</option>{genes.map((g) => <option key={g.nama}>{g.nama}</option>)}</select>
    </label>
  );
  return (
    <div className="d-sub mt-3 flex flex-col gap-3 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {pilih("a", "Gen pertama")}
        {pilih("b", "Gen kedua (sama = homozigot)")}
        <Isian label="Nama hasil khusus" {...isi("nama")} maks={120} />
        <label className="flex flex-col gap-1.5 text-sm font-medium">Risiko
          <select className={select} value={f.tingkat} onChange={(e) => setF((x) => ({ ...x, tingkat: e.target.value as TingkatRisiko | "" }))}><option value="">Tidak ada</option><option value="letal">Letal</option><option value="berat">Berat</option><option value="sedang">Sedang</option></select>
        </label>
      </div>
      {f.tingkat && <Isian label="Efek risiko" {...isi("efek")} baris={2} maks={600} />}
      <Isian label="Catatan" {...isi("catatan")} baris={2} maks={600} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={proses} className={tombolEmas} onClick={() => simpan(() => simpanAturanAksi({ ...f, tingkat: f.tingkat || null }, lama), tutup)}>Simpan aturan</button>
        <button type="button" onClick={tutup} className={tombolSub}>Batal</button>
        {lama && <span className="ml-auto"><Hapus apa="aturan" onYa={() => simpan(() => hapusAturanAksi(lama), tutup)} /></span>}
      </div>
    </div>
  );
}

const BARU = "\u0000baru";

export function TabGen({ data }: { data: DataGen }) {
  const [q, setQ] = useState("");
  const [tipe, setTipe] = useState("");
  const [buka, setBuka] = useState<string | null>(null);
  const [aturan, setAturan] = useState<string | null>(null);
  const kompleks = [...new Set(data.genes.map((g) => g.kompleks).filter((k): k is string => !!k))].sort();
  const cari = q.trim().toLowerCase();
  const genes = data.genes.filter((g) => (!tipe || g.tipe === tipe) && (!cari || [g.nama, ...g.alias].some((n) => n.toLowerCase().includes(cari))));
  const edit = "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-sand";
  return (
    <>
      <section className={kartu}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold">Daftar gen</h2>
          <Link href="/kalkulator-gen" target="_blank" className={tombolSub}><FlaskConical size={16} aria-hidden /> Uji di kalkulator</Link>
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <div className="relative grow">
            <Search size={16} className="absolute left-4 top-[15px]" aria-hidden />
            <input className={`${inputAdmin} !pl-11`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama gen" aria-label="Cari gen" />
          </div>
          <select className={`${inputAdmin} sm:!w-[220px]`} value={tipe} onChange={(e) => setTipe(e.target.value)} aria-label="Filter tipe pewarisan"><option value="">Semua tipe</option>{TIPE.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] text-mocha-700">{genes.length} dari {data.genes.length} gen</span>
          <button type="button" onClick={() => setBuka(BARU)} className={tombolSub}><Plus size={16} aria-hidden /> Tambah gen</button>
        </div>
        {buka === BARU && <FormGen gen={null} kompleks={kompleks} tutup={() => setBuka(null)} />}
        <ul className="mt-3 flex flex-col gap-2">
          {genes.map((g) => (
            <li key={g.nama} className="d-sub p-3">
              <div className="flex items-center gap-2">
                <div className="min-w-0 grow">
                  <p className="truncate text-[15px] font-medium">{g.nama}</p>
                  <p className="truncate text-[13px] text-mocha-700">{labelTipe(g.tipe)}{g.kompleks ? ` · ${g.kompleks}` : ""}{g.lethal ? " · lethal" : ""}{g.tipePasti ? "" : " · tidak ikut dihitung"}</p>
                </div>
                <Link href={`/kalkulator-gen?gen=${encodeURIComponent(g.nama)}`} target="_blank" aria-label={`Uji ${g.nama} di kalkulator`} title="Uji di kalkulator" className={edit}><FlaskConical size={16} aria-hidden /></Link>
                <button type="button" aria-label={`Edit ${g.nama}`} aria-expanded={buka === g.nama} onClick={() => setBuka(buka === g.nama ? null : g.nama)} className={edit}><Pencil size={16} aria-hidden /></button>
              </div>
              {buka === g.nama && <FormGen gen={g} kompleks={kompleks} tutup={() => setBuka(null)} />}
            </li>
          ))}
        </ul>
      </section>

      <section className={`${kartu} mt-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold">Aturan pengecualian</h2>
          <button type="button" onClick={() => setAturan(BARU)} className={tombolSub}><Plus size={16} aria-hidden /> Tambah aturan</button>
        </div>
        <p className="mt-1 text-[14px] text-mocha-700">Nama hasil khusus dan risiko untuk pasangan gen tertentu.</p>
        {aturan === BARU && <FormAturan aturan={null} genes={data.genes} tutup={() => setAturan(null)} />}
        <ul className="mt-3 flex flex-col gap-2">
          {data.aturan.map((r) => {
            const k = `${r.a}|${r.b}`;
            return (
              <li key={k} className="d-sub p-3">
                <div className="flex items-center gap-2">
                  <div className="min-w-0 grow">
                    <p className="truncate text-[15px] font-medium">{r.a} × {r.b}</p>
                    <p className="truncate text-[13px] text-mocha-700">{[r.nama, r.risiko && `risiko ${r.risiko.tingkat}`].filter(Boolean).join(" · ") || r.catatan}</p>
                  </div>
                  <button type="button" aria-label={`Edit aturan ${r.a} × ${r.b}`} aria-expanded={aturan === k} onClick={() => setAturan(aturan === k ? null : k)} className={edit}><Pencil size={16} aria-hidden /></button>
                </div>
                {aturan === k && <FormAturan aturan={r} genes={data.genes} tutup={() => setAturan(null)} />}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
