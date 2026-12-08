import type { Metadata } from "next";
import Link from "next/link";
import { TabGeser } from "@/components/transaksi/admin/TabGeser";
import { KepalaHalaman } from "@/components/admin/KepalaHalaman";
import { bulanDalam, labelBulan, periodeDari, tanggalWIB } from "@/lib/hitung/keuangan";
import { requireAdmin } from "@/lib/auth";
import { dataKeuangan } from "@/lib/repo/keuangan";
import { FilterPeriode } from "@/components/admin/keuangan/FilterPeriode";
import { TabPengeluaran } from "@/components/admin/keuangan/TabPengeluaran";
import { TabRingkasan } from "@/components/admin/keuangan/TabRingkasan";
import { TabArusKas } from "@/components/admin/keuangan/TabArusKas";
import { TabLabaRugi } from "@/components/admin/keuangan/TabLabaRugi";
import { TabTitipan } from "@/components/admin/keuangan/TabTitipan";
import "@/components/admin/keuangan/keuangan.css";

export const metadata: Metadata = { title: "Keuangan" };
const TAB = [["ringkasan", "Ringkasan"], ["arus", "Arus kas"], ["laba", "Laba rugi"], ["pengeluaran", "Pengeluaran"], ["titipan", "Titipan & piutang"]] as const;
type SP = { tab?: string; periode?: string; dari?: string; sampai?: string };

export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;
  const tab = TAB.find(([t]) => t === sp.tab)?.[0] ?? "ringkasan";
  const p = periodeDari(sp);
  const d = await dataKeuangan();
  const query = new URLSearchParams({ periode: p.kode, ...(p.kode === "tanggal" ? { dari: p.dari, sampai: p.sampai } : {}) }).toString();

  const bilah = (ekspor: React.ReactNode) => <FilterPeriode dasar="/admin/keuangan" p={p} tab={tab}>{ekspor}</FilterPeriode>;
  const bulan = bulanDalam(p.dari, p.sampai, 6);

  return (
    <div className="mx-auto max-w-[1180px]">
      <KepalaHalaman>
        <h1 className="font-display text-[40px] font-semibold leading-[1.02] lg:text-[56px]">Keuangan</h1>
        <p className="mt-3 text-[15px] lg:text-[16px]" style={{ color: "var(--d-redup)" }}>Uang masuk, keluar, dan laba toko.</p>
      </KepalaHalaman>
      <div className="k-tanpaCetak lg:hidden">
      <TabGeser aktif={tab} label="Tab keuangan" className="d-kaca noscroll mt-6 flex gap-1 overflow-x-auto p-1.5">
        {TAB.map(([id, label]) => (
          <Link key={id} href={`/admin/keuangan?tab=${id}&${query}`} aria-current={tab === id ? "page" : undefined} className={`flex h-10 shrink-0 grow items-center justify-center rounded-pil px-4 text-[14px] ${tab === id ? "d-tombolEmas font-semibold" : "d-baris text-mocha-700"}`}>{label}</Link>
        ))}
      </TabGeser>
      </div>
      <div>
        {tab === "ringkasan" && <TabRingkasan d={d} p={p} bilah={bilah} />}
        {tab === "arus" && <TabArusKas d={d} p={p} bilah={bilah} />}
        {tab === "laba" && <TabLabaRugi d={d} p={p} bilah={bilah} />}
        {tab === "pengeluaran" && (
          <TabPengeluaran
            baris={d.pengeluaran.filter((x) => x.tanggal >= p.dari && x.tanggal <= p.sampai)}
            kategori={d.kategori} ular={[...d.ular.values()].map((u) => ({ id: u.id, nama: u.nama }))}
            hariIni={tanggalWIB(new Date())} p={p}
            totalLalu={d.pengeluaran.filter((x) => x.tanggal >= p.dariLalu && x.tanggal <= p.sampaiLalu).reduce((a, x) => a + x.nominal, 0)}
            tren={{ label: bulan.map((b) => labelBulan(b)), nilai: bulan.map((b) => d.pengeluaran.filter((x) => x.tanggal.startsWith(b)).reduce((a, x) => a + x.nominal, 0)) }}
          />
        )}
        {tab === "titipan" && <TabTitipan d={d} bilah={bilah} />}
      </div>
    </div>
  );
}
