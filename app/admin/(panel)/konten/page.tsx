import type { Metadata } from "next";
import Link from "next/link";
import { KepalaHalaman } from "@/components/admin/KepalaHalaman";
import { TabBeranda } from "@/components/admin/konten/TabBeranda";
import { TabFaq } from "@/components/admin/konten/TabFaq";
import { TabGen } from "@/components/admin/konten/TabGen";
import { TabPerawatan } from "@/components/admin/konten/TabPerawatan";
import { TabTestimoni } from "@/components/admin/konten/TabTestimoni";
import { TabGeser } from "@/components/transaksi/admin/TabGeser";
import { requireAdmin } from "@/lib/auth";
import { genRepo } from "@/lib/repo/gen";
import { ambilKontenAdmin } from "@/lib/repo/konten-admin";
import "@/components/transaksi/admin/d2.css";

export const metadata: Metadata = { title: "Konten" };

const TAB = [["beranda", "Beranda"], ["perawatan", "Perawatan"], ["faq", "FAQ"], ["testimoni", "Testimoni"], ["gen", "Data gen"]] as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const tab = TAB.find(([t]) => t === sp.tab)?.[0] ?? "beranda";
  const k = tab === "gen" ? null : await ambilKontenAdmin();
  return (
    <div className="d2 mx-auto max-w-[900px]">
      <KepalaHalaman>
        <h1 className="font-display text-[40px] font-semibold leading-none lg:text-[48px]">Konten</h1>
        <p className="mt-3 text-[15px]" style={{ color: "var(--d-redup)" }}>Isi halaman toko dan data gen kalkulator.</p>
      </KepalaHalaman>
      <TabGeser aktif={tab} label="Sub-halaman konten" className="d-kaca noscroll mt-6 flex gap-1 overflow-x-auto p-1.5">
        {TAB.map(([t, label]) => (
          <Link key={t} href={`/admin/konten?tab=${t}`} aria-current={tab === t ? "page" : undefined} className={`flex h-10 shrink-0 grow items-center justify-center rounded-pil px-7 text-[14px] lg:px-4 ${tab === t ? "d-tombolEmas font-semibold" : "d-baris text-mocha-700"}`}>{label}</Link>
        ))}
      </TabGeser>
      <div className="mt-5">
        {tab === "gen" ? <TabGen data={await genRepo.ambilDataGen()} />
          : tab === "beranda" ? <TabBeranda awal={k!.beranda} />
          : tab === "perawatan" ? <TabPerawatan awal={k!.perawatan} />
          : tab === "faq" ? <TabFaq awal={k!.faqs} />
          : <TabTestimoni awal={k!.testimoni} />}
      </div>
    </div>
  );
}
