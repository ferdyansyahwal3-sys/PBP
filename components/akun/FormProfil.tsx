"use client";
import { useActionState } from "react";
import { simpanProfilAksi } from "@/app/(toko)/akun/aksi";
import { Kolom, kelasInput, kelasTeks } from "@/components/transaksi/Kolom";
import type { Profil } from "@/lib/repo/akun-types";
import { Kirim, Pesan } from "./FormAkun";

export function FormProfil({ awal, provinsi }: { awal: Profil; provinsi: string[] }) {
  const [s, aksi, proses] = useActionState(simpanProfilAksi, undefined);
  const isian = (k: keyof Profil, label: string, p: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Kolom label={label}><input name={k} className={kelasInput()} defaultValue={awal[k]} {...p} /></Kolom>
  );
  return (
    // React mengosongkan form setelah aksi: kunci diganti supaya nilai terbaru dari server yang tampil
    <form key={JSON.stringify(awal)} action={aksi} className="flex flex-col gap-4">
      {isian("nama", "Nama lengkap", { autoComplete: "name", required: true })}
      {isian("hp", "Nomor HP (WhatsApp)", { inputMode: "tel", autoComplete: "tel" })}
      {isian("email", "Email untuk nota", { type: "email", autoComplete: "email" })}
      <Kolom label="Provinsi">
        <select name="provinsi" className={kelasInput()} defaultValue={awal.provinsi}>
          <option value="">Pilih provinsi</option>
          {provinsi.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </Kolom>
      {isian("kota", "Kota/kabupaten")}
      <div className="grid gap-4 sm:grid-cols-2">{isian("kelurahan", "Kelurahan/desa")}{isian("kecamatan", "Kecamatan")}</div>
      <Kolom label="Jalan, nomor rumah, patokan"><textarea name="jalan" rows={2} className={kelasTeks()} defaultValue={awal.jalan} autoComplete="street-address" /></Kolom>
      <div className="grid grid-cols-3 gap-3">{isian("rt", "RT", { inputMode: "numeric", maxLength: 3 })}{isian("rw", "RW", { inputMode: "numeric", maxLength: 3 })}{isian("kode_pos", "Kode pos", { inputMode: "numeric", maxLength: 5 })}</div>
      <Pesan s={s} />
      <Kirim proses={proses}>Simpan data</Kirim>
    </form>
  );
}
