import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ClipboardCheck, CreditCard, ShieldCheck } from "lucide-react";
import { TamanLogin } from "@/components/admin/TamanLogin";
import { Logo } from "@/components/Logo";
import { getAdmin } from "@/lib/auth";
import { FormMasuk } from "./FormMasuk";

export const metadata: Metadata = { title: "Masuk" };

const LANGKAH = [
  { ikon: CreditCard, judul: "Pembeli bayar lewat link", teks: "Bukti bayar masuk otomatis ke panel." },
  { ikon: ShieldCheck, judul: "Ular ditahan sementara", teks: "Stok aman selama menunggu pembayaran." },
  { ikon: ClipboardCheck, judul: "Cek bukti, lalu ACC", teks: "Satu ketukan, pesanan lanjut dikirim." },
];

const LOGO_PUTIH = "[&_img]:brightness-0 [&_img]:invert";

export default async function Masuk() {
  if (await getAdmin()) redirect("/admin/ular");
  return (
    <main className="min-h-screen bg-krem lg:grid lg:grid-cols-[1.08fr_1fr] lg:gap-0 lg:p-4">
      {/* Panel taman — laptop */}
      <section
        aria-hidden
        className="relative hidden overflow-hidden rounded-[32px] lg:flex lg:min-h-[calc(100vh-32px)] lg:flex-col lg:justify-between"
      >
        <TamanLogin className="absolute inset-0 h-full w-full" />
        <div className="relative z-10 p-10">
          <span className={`inline-block ${LOGO_PUTIH}`}><Logo tinggi={34} /></span>
          <h2 className="mt-8 max-w-[420px] font-display text-[44px] font-semibold leading-[1.05] text-krem drop-shadow-[0_2px_12px_rgba(40,20,5,.5)]">
            Kelola ular dan pesanan, lebih tenang.
          </h2>
        </div>
        <ul className="relative z-10 grid grid-cols-3 gap-3 p-6">
          {LANGKAH.map((l, i) => (
            <li key={l.judul} className="rounded-[20px] border border-white/30 bg-[#3B2008]/45 p-4 text-krem backdrop-blur-md">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emas/90 text-mocha-900">
                <l.ikon size={18} />
              </span>
              <p className="mt-3 text-[11px] font-medium uppercase tracking-wider text-emas">Langkah {i + 1}</p>
              <p className="mt-1 text-[14px] font-semibold leading-snug">{l.judul}</p>
              <p className="mt-1 text-[12px] leading-snug text-krem/80">{l.teks}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Hero gradasi — HP */}
      <header
        className="relative overflow-hidden px-6 pb-16 pt-10 text-krem lg:hidden"
        style={{ background: "linear-gradient(160deg,#3F2209 0%,#8A5422 48%,#E59A32 100%)" }}
      >
        <TamanLogin className="pointer-events-none absolute inset-0 h-full w-full opacity-35" />
        <span className={`relative inline-block ${LOGO_PUTIH}`}><Logo tinggi={30} /></span>
        <h2 className="relative mt-6 max-w-[280px] font-display text-[32px] font-semibold leading-[1.05]">
          Kelola ular dan pesanan, lebih tenang.
        </h2>
        <p className="relative mt-2 text-[14px] text-krem/85">Masuk untuk membuka panel admin.</p>
      </header>

      {/* Form */}
      <section className="relative -mt-8 rounded-t-[32px] bg-krem px-6 pb-12 pt-9 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:px-10 lg:py-12">
        <div className="mx-auto w-full max-w-[400px]">
          <h1 className="font-display text-[36px] font-semibold leading-none text-mocha-900 lg:text-[42px]">Masuk admin</h1>
          <p className="mt-2 text-mocha-700">Khusus pengelola toko. Silakan masuk untuk melanjutkan.</p>
          <FormMasuk />
        </div>
      </section>
    </main>
  );
}
