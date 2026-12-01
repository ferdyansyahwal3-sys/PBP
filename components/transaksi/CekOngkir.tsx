"use client";
import { useState } from "react";
import { linkWA, formatRupiah } from "@/lib/format";
import { hitungOngkir, kgDibulatkan } from "@/lib/hitung/ongkir";

/** Cek ongkir di Detail ular (PRD halaman 3): pilih wilayah → berat dibulatkan × tarif. Tarif kosong → tanya via WA. */
export function CekOngkir({ wilayah, beratGram, wa, namaUlar }: {
  wilayah: { provinsi: string; pulau: "jawa" | "luar_jawa"; tarif: number | null }[]; beratGram: number; wa: string; namaUlar: string;
}) {
  const [prov, setProv] = useState("");
  const w = wilayah.find((x) => x.provinsi === prov);
  const kg = kgDibulatkan(beratGram);
  return (
    <section className="mt-6" aria-labelledby="cek-ongkir">
      <h2 id="cek-ongkir" className="font-display text-2xl font-semibold">Cek ongkir</h2>
      <select aria-label="Pilih provinsi tujuan" value={prov} onChange={(e) => setProv(e.target.value)} className="mt-2 h-[50px] w-full rounded-pil border border-sand bg-putih-hangat px-5 text-[15px]">
        <option value="">Pilih provinsi tujuan</option>
        {wilayah.map((x) => <option key={x.provinsi} value={x.provinsi}>{x.provinsi}</option>)}
      </select>
      {w && (
        <p className="mt-3 text-[15px] text-mocha-700" role="status">
          {w.tarif === null ? (
            <>Ongkir ke {w.provinsi} belum diatur. <a className="font-medium text-mocha-900 underline-offset-2 hover:underline" href={linkWA(wa, `Halo Presiden Ball Phyton, berapa ongkir ${namaUlar} ke ${w.provinsi}?`)}>Tanyakan ongkir via WA</a>.</>
          ) : (
            <>{kg} kg × {formatRupiah(w.tarif)} = <b className="tabular text-mocha-900">{formatRupiah(hitungOngkir(beratGram, w.tarif))}</b> <span className="block text-[13px]">Estimasi, sudah termasuk packing.</span></>
          )}
        </p>
      )}
    </section>
  );
}
