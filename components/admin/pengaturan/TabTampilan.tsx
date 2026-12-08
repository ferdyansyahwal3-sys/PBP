"use client";
import Image from "next/image";
import { Check } from "lucide-react";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { simpanTemaAksi } from "@/app/admin/(panel)/pengaturan/aksi-umum";
import { tombolUtama } from "@/components/transaksi/admin/Dialog";

const TEMA = [
  { id: "konsep3", nama: "Konsep 1", ket: "Terang dan lapang. Hero berisi tiga kapsul ular unggulan.", gambar: "/tema/konsep3.jpg" },
  { id: "konsep4", nama: "Konsep 2", ket: "Blok gradasi mocha–emas dengan kartu kaca ular unggulan.", gambar: "/tema/konsep4.jpg" },
  { id: "konsep5", nama: "Konsep 3", ket: "Latar putih dengan hero cokelat tua dan kartu kaca ular unggulan.", gambar: "/tema/konsep5.jpg" },
] as const;

/** Tab Tampilan: pilih tema web utama. Berlaku langsung untuk semua pengunjung, tanpa deploy ulang. */
export function TabTampilan({ awal }: { awal: (typeof TEMA)[number]["id"] }) {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [pilih, setPilih] = useState(awal);
  const [tersimpan, setTersimpan] = useState(awal);
  return (
    <section className="mt-6 flex flex-col gap-5 rounded-[22px] border border-sand bg-putih-hangat p-5 lg:p-6">
      <div>
        <h2 className="font-display text-2xl font-semibold">Tampilan web utama</h2>
        <p className="mt-1 text-[15px] text-mocha-700">Pilih tema yang dilihat pembeli. Berlaku langsung untuk semua pengunjung tanpa deploy ulang. Panel admin ini tidak ikut berubah.</p>
      </div>
      <div role="radiogroup" aria-label="Tema web utama" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {TEMA.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={pilih === t.id} onClick={() => setPilih(t.id)}
            className={`flex flex-col overflow-hidden rounded-[22px] border-2 bg-putih-hangat text-left ${pilih === t.id ? "border-mocha-900" : "border-sand"}`}>
            <span className="relative block aspect-[16/10] w-full bg-linen">
              <Image src={t.gambar} alt={`Pratinjau tema ${t.nama}`} fill sizes="(min-width:640px) 340px, 100vw" className="object-cover object-top" />
            </span>
            <span className="flex items-start gap-3 p-4">
              <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${pilih === t.id ? "border-mocha-900 bg-mocha-900 text-krem" : "border-taupe"}`}>{pilih === t.id && <Check size={14} aria-hidden />}</span>
              <span><span className="block text-[17px] font-semibold">{t.nama}{tersimpan === t.id && <span className="ml-2 text-[13px] font-normal text-mocha-700">sedang dipakai</span>}</span><span className="block text-[14px] text-mocha-700">{t.ket}</span></span>
            </span>
          </button>
        ))}
      </div>
      <div>
        <button type="button" disabled={proses || pilih === tersimpan} onClick={() => mulai(async () => { const h = await simpanTemaAksi(pilih); if (h.ok) setTersimpan(pilih); toast(h.ok ? "Tema diganti, langsung berlaku" : h.error, !h.ok); })} className={tombolUtama} style={{ background: "var(--g-tombol)" }}>Simpan tema</button>
      </div>
    </section>
  );
}
