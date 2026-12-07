"use client";
import { useState } from "react";
import { simpanBerandaAksi } from "@/app/admin/(panel)/konten/aksi";
import type { KontenBeranda } from "@/lib/types";
import { BarSimpan, Isian, kartu, useBelumSimpan, useSimpan } from "./bersama";

export function TabBeranda({ awal }: { awal: KontenBeranda }) {
  const [k, setK] = useState(awal);
  const { proses, simpan } = useSimpan();
  const kotor = useBelumSimpan(awal, k);
  const isi = (kunci: Exclude<keyof KontenBeranda, "langkah">) => ({ nilai: k[kunci], onUbah: (v: string) => setK((x) => ({ ...x, [kunci]: v })) });
  const langkah = (i: number, kunci: "judul" | "isi", v: string) => setK((x) => ({ ...x, langkah: x.langkah.map((l, j) => (j === i ? { ...l, [kunci]: v } : l)) }));
  return (
    <>
      <section className={`${kartu} flex flex-col gap-4`}>
        <h2 className="font-display text-2xl font-semibold">Bagian atas</h2>
        <Isian label="Teks kecil" {...isi("eyebrow")} maks={60} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Isian label="Judul (tegak)" {...isi("judul_awal")} maks={60} />
          <Isian label="Judul (miring)" {...isi("judul_miring")} maks={60} />
          <Isian label="Sambungan judul" {...isi("judul_akhir")} maks={60} />
        </div>
        <Isian label="Deskripsi" {...isi("deskripsi")} baris={3} maks={300} />
        <p className="text-[13px] text-mocha-700">Ular unggulan dipilih dari form ular.</p>
      </section>
      <section className={`${kartu} mt-4 flex flex-col gap-4`}>
        <h2 className="font-display text-2xl font-semibold">Cara beli</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Isian label="Judul (tegak)" {...isi("cara_judul_awal")} maks={60} />
          <Isian label="Judul (miring)" {...isi("cara_judul_miring")} maks={60} />
          <Isian label="Sambungan judul" {...isi("cara_judul_akhir")} maks={60} />
        </div>
        <Isian label="Deskripsi" {...isi("cara_deskripsi")} baris={2} maks={300} />
        {k.langkah.map((l, i) => (
          <div key={i} className="d-sub flex flex-col gap-3 p-4">
            <Isian label={`Langkah ${i + 1}: judul`} nilai={l.judul} onUbah={(v) => langkah(i, "judul", v)} maks={60} />
            <Isian label="Isi" nilai={l.isi} onUbah={(v) => langkah(i, "isi", v)} baris={2} maks={200} />
          </div>
        ))}
      </section>
      <BarSimpan kotor={kotor} proses={proses} onSimpan={() => simpan(() => simpanBerandaAksi(k))} />
    </>
  );
}
