import type { Metadata } from "next";
import { KepalaHalaman } from "@/components/konten/KepalaHalaman";
import { CariKode } from "@/components/transaksi/CariKode";

export const metadata: Metadata = { title: "Lacak pesanan", description: "Cek status pesanan dengan kode pesananmu.", robots: { index: false } };
export default function Page() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-32 pt-12 lg:px-10 lg:pt-20">
      <KepalaHalaman eyebrow="Lacak pesanan" deskripsi="Masukkan kode pesanan yang kamu terima setelah memesan. Tanpa akun, tanpa login.">Cek <em className="text-mocha-500">pesananmu</em></KepalaHalaman>
      <div className="mt-8"><CariKode /></div>
    </section>
  );
}
