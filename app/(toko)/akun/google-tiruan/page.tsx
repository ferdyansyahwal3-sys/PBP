import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FormGoogleTiruan } from "@/components/akun/FormGoogleTiruan";
import { LatarAkun } from "@/components/akun/LatarAkun";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { tujuanAman } from "@/lib/akun-tujuan";
import { googleAktif, sesiPembeli } from "@/lib/repo/akun";
import { adaSupabase } from "@/lib/repo/index-mode";

export const metadata: Metadata = { title: "Google (tiruan)", robots: { index: false } };

/** Pengganti layar Google selama kunci Google Cloud belum ada. Tidak ada di mode Supabase. */
export default async function GoogleTiruan({ searchParams }: { searchParams: Promise<{ lanjut?: string }> }) {
  if (adaSupabase || !googleAktif()) notFound();
  const lanjut = tujuanAman((await searchParams).lanjut);
  if (await sesiPembeli()) redirect(lanjut);
  return (
    <LatarAkun>
      <section className="mx-auto max-w-[460px] px-5 pb-36 pt-8 lg:pt-16">
        <KepalaHalaman eyebrow="Mode tiruan">Daftar dengan <em className="text-mocha-500">Google</em></KepalaHalaman>
        <p className="mt-5 rounded-[18px] bg-linen px-4 py-3 text-[14px] leading-[1.55]">Ini bukan layar Google. Kunci Google belum dipasang, jadi untuk uji coba cukup isi nama dan email. Setelah kunci ada, tombolnya membuka halaman pilih akun Google asli.</p>
        <div className="mt-6"><FormGoogleTiruan lanjut={lanjut} /></div>
        <Link href="/daftar" className="mt-5 inline-block text-[14px] underline underline-offset-4">Kembali, pakai email saja</Link>
      </section>
    </LatarAkun>
  );
}
