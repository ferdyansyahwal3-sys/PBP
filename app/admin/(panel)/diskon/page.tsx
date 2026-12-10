import type { Metadata } from "next";
import { DaftarDiskon } from "@/components/admin/diskon/DaftarDiskon";
import { KepalaHalaman } from "@/components/admin/KepalaHalaman";
import { requireAdmin } from "@/lib/auth";
import { hariWIB } from "@/lib/hitung/diskon";
import { repoDiskon } from "@/lib/repo/diskon";

export const metadata: Metadata = { title: "Diskon" };
export const dynamic = "force-dynamic";

export default async function Page() {
  await requireAdmin();
  const daftar = await repoDiskon.daftar();
  return (
    <div className="mx-auto max-w-[1100px]">
      <KepalaHalaman>
        <h1 className="font-display text-[40px] font-semibold leading-none lg:text-[48px]">Diskon</h1>
        <p className="mt-3 text-[15px]" style={{ color: "var(--d-redup)" }}>Kode promo untuk order, booking, dan PO. Potongan dari harga ular, ongkir tidak ikut dipotong.</p>
      </KepalaHalaman>
      <DaftarDiskon daftar={daftar} hariIni={hariWIB()} />
    </div>
  );
}
