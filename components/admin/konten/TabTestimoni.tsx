"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { simpanTestimoniAksi } from "@/app/admin/(panel)/konten/aksi";
import type { Testimoni } from "@/lib/repo/konten";
import { BarSimpan, Gambar, geser, Isian, kartu, tombolSub, Urutan, useBelumSimpan, useSimpan } from "./bersama";

const rapikan = (t: Testimoni) => ({ id: t.id, jenis: t.jenis ?? ("teks" as const), nama: t.nama, kota: t.kota ?? "", isi: t.isi ?? "", foto_url: t.foto_url, tampil: t.tampil });
const ss = (a: Testimoni[]) => a.filter((t) => t.jenis === "screenshot").map(rapikan);

/** Testimoni = screenshot chat WA. Baris jenis lama tidak ditampilkan, tetapi ikut disimpan ulang supaya tidak hilang. */
export function TabTestimoni({ awal }: { awal: Testimoni[] }) {
  const [list, setList] = useState(() => ss(awal));
  const lama = awal.filter((t) => t.jenis !== "screenshot").map(rapikan);
  const { proses, simpan } = useSimpan();
  const kotor = useBelumSimpan(ss(awal), list);
  const ubah = (id: string, isi: Partial<ReturnType<typeof rapikan>>) => setList((l) => l.map((t) => (t.id === id ? { ...t, ...isi } : t)));
  return (
    <>
      <p className="mb-3 rounded-[14px] border border-bata px-4 py-3 text-[13.5px] text-bata">Samarkan nomor HP dan nama pembeli di screenshot sebelum diunggah, dan minta izin pembelinya.</p>
      <ul className="flex flex-col gap-4">
        {list.length === 0 && <li className={`${kartu} text-mocha-700`}>Belum ada screenshot. Bagian testimoni di Beranda tersembunyi.</li>}
        {list.map((t, i) => (
          <li key={t.id} className={`${kartu} flex flex-col gap-3`}>
            <Gambar url={t.foto_url} onUbah={(u) => ubah(t.id, { foto_url: u })} label="Screenshot" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Isian label="Nama" nilai={t.nama} onUbah={(v) => ubah(t.id, { nama: v })} maks={60} hint="Tampil di bawah gambar, boleh disingkat." />
              <Isian label="Kota" nilai={t.kota} onUbah={(v) => ubah(t.id, { kota: v })} maks={60} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={t.tampil} onChange={(e) => ubah(t.id, { tampil: e.target.checked })} /> Tampil di toko</label>
              <Urutan i={i} n={list.length} apa={`testimoni ${i + 1}`} onGeser={(d) => setList((l) => geser(l, i, d))} onHapus={() => setList((l) => l.filter((x) => x.id !== t.id))} />
            </div>
          </li>
        ))}
      </ul>
      <BarSimpan kotor={kotor} proses={proses} onSimpan={() => simpan(() => simpanTestimoniAksi([...list, ...lama]))}>
        <button type="button" className={tombolSub} onClick={() => setList((l) => [...l, { id: crypto.randomUUID(), jenis: "screenshot", nama: "", kota: "", isi: "", foto_url: null, tampil: true }])}><Plus size={16} aria-hidden /> Tambah screenshot</button>
      </BarSimpan>
    </>
  );
}
