import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DaftarPesanan } from "@/components/akun/DaftarPesanan";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { CariKode } from "@/components/transaksi/CariKode";
import { repoAkun, sesiPembeli } from "@/lib/repo/akun";

export const metadata: Metadata = { title: "Lacak pesanan", description: "Cek status pesanan dengan kode pesananmu.", robots: { index: false } };

/**
 * Lacak pesanan. Sudah masuk akun: 1 pesanan → langsung ke halaman lacaknya, lebih dari 1 → pilih pesanan,
 * belum ada → form kode seperti biasa. Belum masuk: form kode (tanpa akun, tanpa login).
 */
export default async function Page() {
  const s = await sesiPembeli();
  const pesanan = s ? await repoAkun.pesanan(s.id) : [];
  if (pesanan.length === 1) redirect(`/pesanan/${pesanan[0].kode}`);

  if (pesanan.length > 1) {
    return (
      <section className="mx-auto max-w-[1280px] px-5 pb-32 pt-12 lg:px-10 lg:pt-20">
        <KepalaHalaman eyebrow="Lacak pesanan" deskripsi={`Kamu punya ${pesanan.length} pesanan. Pilih yang mau dicek.`}>Pesanan <em className="text-mocha-500">kamu</em></KepalaHalaman>
        <div className="mx-auto mt-8 max-w-[640px] lg:mx-0"><DaftarPesanan pesanan={pesanan} /></div>
        <div className="mx-auto mt-10 max-w-[640px] lg:mx-0">
          <h2 className="font-display text-2xl font-semibold">Punya kode pesanan lain?</h2>
          <p className="mb-4 mt-1 text-[15px] text-mocha-700">Pesanan yang dibuat tanpa masuk akun bisa dicek dengan kodenya.</p>
          <CariKode />
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-32 pt-12 lg:px-10 lg:pt-20">
      <KepalaHalaman eyebrow="Lacak pesanan" deskripsi="Masukkan kode pesanan yang kamu terima setelah memesan. Tanpa akun, tanpa login.">Cek <em className="text-mocha-500">pesananmu</em></KepalaHalaman>
      <div className="mt-8"><CariKode /></div>
      {!s && <p className="mt-6 text-[15px] text-mocha-700 max-lg:text-center">Sudah punya akun? <Link href="/masuk?lanjut=/pesanan" className="font-medium text-mocha-900 underline-offset-2 hover:underline">Masuk</Link> supaya pesananmu muncul otomatis.</p>}
    </section>
  );
}
