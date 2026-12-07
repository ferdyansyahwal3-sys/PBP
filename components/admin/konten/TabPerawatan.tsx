"use client";
import { Eye, Plus } from "lucide-react";
import { useState } from "react";
import { simpanPerawatanAksi } from "@/app/admin/(panel)/konten/aksi";
import { TeksSederhana } from "@/components/konten/TeksSederhana";
import type { BabPerawatan } from "@/lib/repo/konten";
import { BarSimpan, Gambar, geser, Isian, kartu, tombolSub, Urutan, useBelumSimpan, useSimpan } from "./bersama";

const rapikan = (b: BabPerawatan) => ({ ...b, gambar_url: b.gambar_url ?? null, gambar_alt: b.gambar_alt ?? null });

export function TabPerawatan({ awal }: { awal: BabPerawatan[] }) {
  const [bab, setBab] = useState(() => awal.map(rapikan));
  const [pratinjau, setPratinjau] = useState<string | null>(null);
  const { proses, simpan } = useSimpan();
  const kotor = useBelumSimpan(awal.map(rapikan), bab);
  const ubah = (id: string, isi: Partial<BabPerawatan>) => setBab((l) => l.map((b) => (b.id === id ? { ...b, ...isi } : b)) as typeof l);
  return (
    <>
      <ul className="flex flex-col gap-4">
        {bab.length === 0 && <li className={`${kartu} text-mocha-700`}>Belum ada bab.</li>}
        {bab.map((b, i) => (
          <li key={b.id} className={`${kartu} flex flex-col gap-3`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold">Bab {i + 1}</h2>
              <Urutan i={i} n={bab.length} apa={`bab ${i + 1}`} onGeser={(d) => setBab((l) => geser(l, i, d))} onHapus={() => setBab((l) => l.filter((x) => x.id !== b.id))} />
            </div>
            <Isian label="Judul" nilai={b.judul} onUbah={(v) => ubah(b.id, { judul: v })} maks={100} />
            <Isian label="Isi" nilai={b.isi} onUbah={(v) => ubah(b.id, { isi: v })} baris={8} maks={8000} hint="Paragraf dipisah baris kosong. Daftar: awali dengan '- '. Sub-judul: '## '. **tebal**, *miring*." />
            <Gambar url={b.gambar_url} onUbah={(u) => ubah(b.id, { gambar_url: u })} />
            {b.gambar_url && <Isian label="Keterangan gambar" nilai={b.gambar_alt ?? ""} onUbah={(v) => ubah(b.id, { gambar_alt: v })} maks={150} />}
            <div>
              <button type="button" className={tombolSub} aria-expanded={pratinjau === b.id} onClick={() => setPratinjau(pratinjau === b.id ? null : b.id)}><Eye size={16} aria-hidden /> Pratinjau</button>
            </div>
            {pratinjau === b.id && <div className="d-sub p-4"><TeksSederhana isi={b.isi} /></div>}
          </li>
        ))}
      </ul>
      <BarSimpan kotor={kotor} proses={proses} onSimpan={() => simpan(() => simpanPerawatanAksi(bab))}>
        <button type="button" className={tombolSub} onClick={() => setBab((l) => [...l, { id: crypto.randomUUID(), judul: "", isi: "", gambar_url: null, gambar_alt: null }])}><Plus size={16} aria-hidden /> Tambah bab</button>
      </BarSimpan>
    </>
  );
}
