import type { Metadata } from "next";
import { KepalaHalaman } from "@/components/admin/KepalaHalaman";
import { FilterPeriode } from "@/components/admin/keuangan/Bagian";
import { TabPengeluaran } from "@/components/admin/keuangan/TabPengeluaran";
import { requireAdmin } from "@/lib/auth";
import { periodeDari, tanggalWIB } from "@/lib/hitung/keuangan";
import { repo } from "@/lib/repo";
import { repoPengeluaran } from "@/lib/repo/pengeluaran";
import "@/components/admin/keuangan/keuangan.css";

export const metadata: Metadata = { title: "Keuangan" };

/** Kelompok L: baru pengeluaran. Tab lain (Ringkasan, Arus kas, Laba rugi, Titipan) menyusul di kelompok M. */
export default async function Page({ searchParams }: { searchParams: Promise<{ periode?: string; dari?: string; sampai?: string }> }) {
  await requireAdmin();
  const p = periodeDari(await searchParams);
  const [semua, kategori, ular] = await Promise.all([repoPengeluaran.semua(), repoPengeluaran.kategori(), repo.listUlarAdmin()]);

  return (
    <div className="mx-auto max-w-[1100px]">
      <KepalaHalaman>
        <h1 className="font-display text-[40px] font-semibold leading-none lg:text-[48px]">Keuangan</h1>
        <p className="mt-3 text-[15px]" style={{ color: "var(--d-redup)" }}>Pengeluaran operasional toko.</p>
      </KepalaHalaman>
      <FilterPeriode dasar="/admin/keuangan" p={p} />
      <div className="mt-4">
        <TabPengeluaran
          baris={semua.filter((x) => x.tanggal >= p.dari && x.tanggal <= p.sampai)}
          kategori={kategori} ular={ular.map((u) => ({ id: u.id, nama: u.nama }))}
          hariIni={tanggalWIB(new Date())} periode={`${p.dari}_${p.sampai}`}
        />
      </div>
    </div>
  );
}
