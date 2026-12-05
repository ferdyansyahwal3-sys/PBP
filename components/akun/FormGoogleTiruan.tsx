"use client";
import { useActionState } from "react";
import { googleTiruanAksi } from "@/app/(toko)/akun/aksi";
import { Kolom, kelasInput } from "@/components/transaksi/Kolom";
import { Kirim, Pesan } from "./FormAkun";

export function FormGoogleTiruan({ lanjut }: { lanjut: string }) {
  const [s, aksi, proses] = useActionState(googleTiruanAksi, undefined);
  return (
    <form action={aksi} className="flex flex-col gap-4">
      <input type="hidden" name="lanjut" value={lanjut} />
      <Kolom label="Nama di akun Google"><input name="nama" className={kelasInput()} defaultValue={s?.nama} required /></Kolom>
      <Kolom label="Email Google"><input name="email" type="email" className={kelasInput()} defaultValue={s?.email} required /></Kolom>
      <Pesan s={s} />
      <Kirim proses={proses}>Lanjutkan</Kirim>
    </form>
  );
}
