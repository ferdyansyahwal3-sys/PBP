"use client";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { simpanOngkirAksi } from "@/app/admin/(panel)/pengaturan/aksi-pembayaran";
import { formatRupiah, titikRibuan } from "@/lib/format";
import { KELOMPOK, PULAU } from "@/lib/hitung/pulau";
import type { Tarif } from "@/lib/hitung/types";
import { inputAdmin, tombolUtama } from "./Dialog";

const kartu = "d-kaca p-5 lg:p-6";

const CARA = [["pulau", "Per pulau", `${PULAU.length} tarif, satu per pulau.`], ["kelompok", "Jawa, Luar Jawa, Papua", "3 tarif saja."]] as const;
const DAFTAR = { pulau: PULAU, kelompok: KELOMPOK } as const;
type Cara = keyof typeof DAFTAR;

/** Tab Ongkir: admin memilih satu dari dua cara hitung; halaman pembeli memakai cara yang tersimpan. */
export function TabOngkir({ tarif, mode }: { tarif: Tarif[]; mode: Tarif["jenis"] }) {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [cara, setCara] = useState<Cara>(mode === "kelompok" ? "kelompok" : "pulau");
  const [isi, setIsi] = useState<Record<string, string>>(Object.fromEntries(tarif.map((t) => [`${t.jenis}:${t.kunci}`, String(t.tarif_per_kg)])));
  const angka = (v: string) => v.replace(/\D/g, "");
  const simpan = () => mulai(async () => {
    const daftar = (Object.keys(DAFTAR) as Cara[]).flatMap((jenis) => DAFTAR[jenis].flatMap((x) => {
      const v = isi[`${jenis}:${x.kunci}`];
      return v ? [{ jenis, kunci: x.kunci, tarif_per_kg: Number(v) }] : [];
    }));
    const h = await simpanOngkirAksi({ mode: cara, tarif: daftar });
    toast(h.ok ? "Tersimpan" : h.error, !h.ok);
  });
  return (
    <section className={`${kartu} mt-6 flex flex-col gap-5`}>
      <div>
        <h2 className="font-display text-2xl font-semibold">Ongkir</h2>
        <p className="mt-1 text-[15px] text-mocha-700">Ongkir = berat dibulatkan ke atas (minimal 1 kg) × tarif per kg, sudah termasuk packing. Berlaku untuk transaksi baru.</p>
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Cara hitung yang dipakai di halaman pembeli</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {CARA.map(([id, nama, ket]) => (
            <label key={id} className={`d-sub flex cursor-pointer items-start gap-3 p-4 ${cara === id ? "!border-[var(--d-jingga)]" : ""}`}>
              <input type="radio" name="cara-ongkir" checked={cara === id} onChange={() => setCara(id)} className="mt-1 h-4 w-4 accent-[var(--d-jingga)]" />
              <span><span className="block text-[15px] font-semibold">{nama}</span><span className="block text-[13px] text-mocha-700">{ket}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        {DAFTAR[cara].map((p) => {
          const k = `${cara}:${p.kunci}`;
          return (
            <label key={k} className="flex flex-col gap-1.5 text-sm font-medium">{p.label} (Rp per kg)
              <input className={inputAdmin} inputMode="numeric" value={titikRibuan(isi[k] ?? "")} onChange={(e) => setIsi({ ...isi, [k]: angka(e.target.value) })} placeholder="mis. 30.000" />
              <span className="tabular text-[13px] font-normal text-mocha-700">{isi[k] ? `${formatRupiah(Number(isi[k]))}/kg` : "Belum diisi: pembeli diminta tanya via WA"}</span>
            </label>
          );
        })}
      </div>
      <div><button type="button" disabled={proses} onClick={simpan} className={`${tombolUtama} d-tombolEmas`}>Simpan</button></div>
    </section>
  );
}
