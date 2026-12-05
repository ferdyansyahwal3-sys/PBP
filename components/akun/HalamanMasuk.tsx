import Link from "next/link";
import { redirect } from "next/navigation";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { tujuanAman } from "@/lib/akun-tujuan";
import { googleAktif, sesiPembeli } from "@/lib/repo/akun";
import { FormAkun, type ModeAkun } from "./FormAkun";
import { LatarAkun } from "./LatarAkun";

/** Isi /masuk dan /daftar. */
export async function HalamanMasuk({ mode, lanjut, galat }: { mode: ModeAkun; lanjut?: string; galat?: string }) {
  if (await sesiPembeli()) redirect(tujuanAman(lanjut));
  return (
    <LatarAkun>
      <section className="mx-auto max-w-[460px] px-5 pb-36 pt-8 lg:pt-16">
        <KepalaHalaman eyebrow="Akun pembeli" deskripsi="Pesanan dan alamatmu tersimpan, order berikutnya terisi otomatis.">
          {mode === "daftar" ? <>Buat <em className="text-mocha-500">akun</em></> : <>Masuk <em className="text-mocha-500">akun</em></>}
        </KepalaHalaman>
        {galat === "google" && <p role="alert" className="mt-5 rounded-[18px] border border-bata bg-[#FBEDE9] px-4 py-3 text-sm text-bata">Masuk lewat Google belum berhasil. Coba lagi, atau pakai email.</p>}
        <div className="mt-7 border-t border-sand pt-7"><FormAkun mode={mode} google={googleAktif()} lanjut={lanjut ? tujuanAman(lanjut) : ""} /></div>
        {mode === "masuk" && <Link href="/daftar" className="mt-6 inline-block text-[14px] underline underline-offset-4">Belum punya akun? Buat akun</Link>}
      </section>
    </LatarAkun>
  );
}
