"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { simpanTestimoniAksi } from "@/app/admin/(panel)/konten/aksi";
import type { JenisTestimoni, Testimoni } from "@/lib/repo/konten";
import { BarSimpan, Gambar, geser, Isian, kartu, tombolSub, Urutan, useBelumSimpan, useSimpan } from "./bersama";

const rapikan = (t: Testimoni) => ({ id: t.id, jenis: (t.jenis ?? "teks") as JenisTestimoni, nama: t.nama, kota: t.kota ?? "", isi: t.isi ?? "", foto_url: t.foto_url, tampil: t.tampil });
const JENIS: [JenisTestimoni, string][] = [["teks", "Teks"], ["screenshot", "Screenshot WA"], ["foto", "Foto terkirim"]];

export function TabTestimoni({ awal }: { awal: Testimoni[] }) {
  const [list, setList] = useState(() => awal.map(rapikan));
  const { proses, simpan } = useSimpan();
  const kotor = useBelumSimpan(awal.map(rapikan), list);
  const ubah = (id: string, isi: Partial<ReturnType<typeof rapikan>>) => setList((l) => l.map((t) => (t.id === id ? { ...t, ...isi } : t)));
  return (
    <>
      <ul className="flex flex-col gap-4">
        {list.length === 0 && <li className={`${kartu} text-mocha-700`}>Belum ada testimoni. Bagian testimoni di Beranda tersembunyi.</li>}
        {list.map((t, i) => (
          <li key={t.id} className={`${kartu} flex flex-col gap-3`}>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Jenis testimoni">
              {JENIS.map(([j, l]) => (
                <button key={j} type="button" aria-pressed={t.jenis === j} onClick={() => ubah(t.id, { jenis: j })} className={`h-10 cursor-pointer rounded-pil px-4 text-[13.5px] ${t.jenis === j ? "d-tombolEmas font-semibold" : "d-tombolSub"}`}>{l}</button>
              ))}
            </div>
            {t.jenis === "screenshot" && <p className="rounded-[14px] border border-bata px-4 py-3 text-[13.5px] text-bata">Samarkan nomor HP dan nama pembeli di gambar sebelum diunggah, dan minta izin pembelinya.</p>}
            <div className="grid gap-3 sm:grid-cols-2">
              <Isian label="Nama" nilai={t.nama} onUbah={(v) => ubah(t.id, { nama: v })} maks={60} />
              <Isian label="Kota" nilai={t.kota} onUbah={(v) => ubah(t.id, { kota: v })} maks={60} />
            </div>
            {t.jenis !== "screenshot" && <Isian label={t.jenis === "teks" ? "Isi testimoni" : "Isi (boleh kosong)"} nilai={t.isi} onUbah={(v) => ubah(t.id, { isi: v })} baris={3} maks={600} />}
            <Gambar url={t.foto_url} onUbah={(u) => ubah(t.id, { foto_url: u })} label={t.jenis === "screenshot" ? "Screenshot" : "Foto"} />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={t.tampil} onChange={(e) => ubah(t.id, { tampil: e.target.checked })} /> Tampil di toko</label>
              <Urutan i={i} n={list.length} apa={`testimoni ${i + 1}`} onGeser={(d) => setList((l) => geser(l, i, d))} onHapus={() => setList((l) => l.filter((x) => x.id !== t.id))} />
            </div>
          </li>
        ))}
      </ul>
      <BarSimpan kotor={kotor} proses={proses} onSimpan={() => simpan(() => simpanTestimoniAksi(list))}>
        <button type="button" className={tombolSub} onClick={() => setList((l) => [...l, { id: crypto.randomUUID(), jenis: "teks", nama: "", kota: "", isi: "", foto_url: null, tampil: true }])}><Plus size={16} aria-hidden /> Tambah testimoni</button>
      </BarSimpan>
    </>
  );
}
