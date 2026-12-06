"use client";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { simpanOngkirAksi } from "@/app/admin/(panel)/pengaturan/aksi-pembayaran";
import { formatRupiah } from "@/lib/format";
import { PULAU } from "@/lib/hitung/pulau";
import type { Tarif } from "@/lib/hitung/types";
import { inputAdmin, tombolUtama } from "./Dialog";

const bg = { background: "var(--g-tombol)" } as const;
const kartu = "rounded-[22px] border border-sand bg-putih-hangat p-5 lg:p-6";

/** Tab Ongkir: tarif per kg untuk tiap pulau, diisi manual (Revisi 1 S2a/S2b). */
export function TabOngkir({ tarif }: { tarif: Tarif[] }) {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [isi, setIsi] = useState<Record<string, string>>(Object.fromEntries(tarif.filter((t) => t.jenis === "pulau").map((t) => [t.kunci, String(t.tarif_per_kg)])));
  const angka = (v: string) => v.replace(/\D/g, "");
  const simpan = () => mulai(async () => {
    const daftar = Object.entries(isi).filter(([, v]) => v !== "").map(([kunci, v]) => ({ kunci, tarif_per_kg: Number(v) }));
    const h = await simpanOngkirAksi({ tarif: daftar });
    toast(h.ok ? "Tersimpan" : h.error, !h.ok);
  });
  return (
    <section className={`${kartu} mt-6 flex flex-col gap-5`}>
      <div>
        <h2 className="font-display text-2xl font-semibold">Ongkir per pulau</h2>
        <p className="mt-1 text-[15px] text-mocha-700">Ongkir = berat dibulatkan ke atas (minimal 1 kg) × tarif per kg pulau tujuan, sudah termasuk packing. Pembeli memilih provinsi, tarifnya mengikuti pulau provinsi itu. Berlaku untuk transaksi baru. Pulau tanpa tarif tidak bisa dipesan dan pembeli diminta tanya via WA.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {PULAU.map((p) => (
          <label key={p.kunci} className="flex flex-col gap-1.5 text-sm font-medium">{p.label} (Rp per kg)
            <input className={inputAdmin} inputMode="numeric" value={isi[p.kunci] ?? ""} onChange={(e) => setIsi({ ...isi, [p.kunci]: angka(e.target.value) })} placeholder="mis. 30000" />
            <span className="tabular text-[13px] font-normal text-mocha-700">{isi[p.kunci] ? `${formatRupiah(Number(isi[p.kunci]))}/kg` : "Belum diisi: pembeli diminta tanya via WA"}</span>
          </label>
        ))}
      </div>
      <div><button type="button" disabled={proses} onClick={simpan} className={tombolUtama} style={bg}>Simpan</button></div>
    </section>
  );
}
