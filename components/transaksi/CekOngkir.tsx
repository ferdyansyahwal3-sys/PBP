"use client";
import { useState, useId } from "react";
import { linkWA, formatRupiah } from "@/lib/format";
import { hitungOngkir, kgDibulatkan } from "@/lib/hitung/ongkir";
import { KELOMPOK, PULAU } from "@/lib/hitung/pulau";

/**
 * Cek ongkir di Detail ular (PRD halaman 3): pilih pulau tujuan (atau 3 kelompok, sesuai pilihan admin) → berat dibulatkan × tarif.
 * Tarif kosong → tanya via WA. Satu pulau = satu tarif, jadi daftar provinsi diringkas per pulau.
 */
export function CekOngkir({ wilayah, mode, beratGram, wa, namaUlar }: {
  wilayah: { provinsi: string; pulau: string; tarif: number | null }[]; mode: string; beratGram: number; wa: string; namaUlar: string;
}) {
  const [kunci, setKunci] = useState("");
  const idJudul = useId();
  const kelompok = mode === "kelompok";
  const kunciDari = (pulau: string) => (kelompok ? (pulau === "jawa" || pulau === "papua" ? pulau : "luar_jawa") : pulau);
  const daftar = (kelompok ? KELOMPOK : PULAU)
    .map((p) => ({ kunci: p.kunci as string, label: p.label as string, tarif: wilayah.find((x) => kunciDari(x.pulau) === p.kunci)?.tarif ?? null }))
    .filter((p) => wilayah.some((x) => kunciDari(x.pulau) === p.kunci));
  const w = daftar.find((x) => x.kunci === kunci);
  const kg = kgDibulatkan(beratGram);
  return (
    <section className="mt-6" aria-labelledby={idJudul}>
      <h2 id={idJudul} className="font-display text-2xl font-semibold">Cek ongkir</h2>
      <select aria-label="Pilih pulau tujuan" value={kunci} onChange={(e) => setKunci(e.target.value)} className="mt-2 h-[50px] w-full rounded-pil border border-sand bg-putih-hangat px-5 text-[15px]">
        <option value="">Pilih pulau tujuan</option>
        {daftar.map((x) => <option key={x.kunci} value={x.kunci}>{x.label}</option>)}
      </select>
      {w && (
        <p className="mt-3 text-[15px] text-mocha-700" role="status">
          {w.tarif === null ? (
            <>Ongkir ke {w.label} belum diatur. <a className="font-medium text-mocha-900 underline-offset-2 hover:underline" href={linkWA(wa, `Halo Presiden Ball Phyton, berapa ongkir ${namaUlar} ke ${w.label}?`)}>Tanyakan ongkir via WA</a>.</>
          ) : (
            <>{kg} kg × {formatRupiah(w.tarif)} = <b className="tabular text-mocha-900">{formatRupiah(hitungOngkir(beratGram, w.tarif))}</b> <span className="block text-[13px]">Estimasi, sudah termasuk packing.</span></>
          )}
        </p>
      )}
    </section>
  );
}
