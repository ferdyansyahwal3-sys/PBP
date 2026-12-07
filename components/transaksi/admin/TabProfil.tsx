"use client";
import { Camera } from "lucide-react";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { simpanProfilAksi } from "@/app/admin/(panel)/pengaturan/aksi-profil";
import type { Profil } from "@/lib/repo/pengaturan";
import { inputAdmin, tombolOutline, tombolUtama } from "./Dialog";

/** Foto profil bulat; tanpa foto otomatis huruf pertama nama toko. */
export function Avatar({ profil, className = "" }: { profil: Profil; className?: string }) {
  return profil.foto
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={profil.foto} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />
    : <span aria-hidden className={`d-tombolEmas flex shrink-0 items-center justify-center rounded-full font-semibold ${className}`}>{profil.nama.trim().charAt(0).toUpperCase() || "P"}</span>;
}

/** Potong tengah jadi persegi 256px supaya ringan disimpan. */
async function kecilkan(berkas: File): Promise<string> {
  const g = await createImageBitmap(berkas);
  const sisi = Math.min(g.width, g.height), c = document.createElement("canvas");
  c.width = c.height = 256;
  c.getContext("2d")!.drawImage(g, (g.width - sisi) / 2, (g.height - sisi) / 2, sisi, sisi, 0, 0, 256, 256);
  return c.toDataURL("image/jpeg", 0.85);
}

export function TabProfil({ awal }: { awal: Profil }) {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [profil, setProfil] = useState(awal);
  const isian = (kunci: "nama" | "pemilik" | "email" | "alamat" | "tentang") => ({
    value: profil[kunci],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setProfil({ ...profil, [kunci]: e.target.value }),
  });
  const label = "flex flex-col gap-1.5 text-sm font-medium";
  const teks = "w-full rounded-[18px] border border-sand bg-putih-hangat px-4 py-3 text-[15px] font-normal";
  const pilihFoto = async (berkas?: File) => {
    if (!berkas) return;
    try { const foto = await kecilkan(berkas); setProfil((x) => ({ ...x, foto })); }
    catch { toast("Foto tidak bisa dibaca. Pakai JPG atau PNG.", true); }
  };
  return (
    <section className="d-kaca mt-6 flex flex-col gap-5 p-5 lg:p-6">
      <div>
        <h2 className="font-display text-2xl font-semibold">Profil</h2>
        <p className="mt-1 text-[15px] text-mocha-700">Data toko, hanya tampil di panel admin. Tanpa foto, dipakai huruf pertama nama toko.</p>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar profil={profil} className="h-24 w-24 text-3xl" />
        <div className="flex flex-wrap gap-2">
          <label className={`${tombolOutline} d-tombolSub cursor-pointer focus-within:outline focus-within:outline-2`}>
            <Camera size={16} aria-hidden /> {profil.foto ? "Ganti foto" : "Pilih foto"}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { pilihFoto(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {profil.foto && <button type="button" onClick={() => setProfil({ ...profil, foto: null })} className={`${tombolOutline} d-tombolSub`}>Hapus foto</button>}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Nama toko<input className={inputAdmin} maxLength={60} {...isian("nama")} /></label>
        <label className={label}>Nama pemilik<input className={inputAdmin} maxLength={60} autoComplete="name" {...isian("pemilik")} /></label>
        <label className={`${label} sm:col-span-2`}>Email<input className={inputAdmin} type="email" maxLength={120} autoComplete="email" {...isian("email")} /></label>
        <label className={`${label} sm:col-span-2`}>Alamat toko<textarea rows={2} className={teks} maxLength={300} {...isian("alamat")} /></label>
        <label className={`${label} sm:col-span-2`}>Tentang toko<textarea rows={3} className={teks} maxLength={300} {...isian("tentang")} /></label>
      </div>
      <div><button type="button" disabled={proses} onClick={() => mulai(async () => { const h = await simpanProfilAksi(profil); toast(h.ok ? "Profil tersimpan" : h.error, !h.ok); })} className={`${tombolUtama} d-tombolEmas`}>Simpan</button></div>
    </section>
  );
}
