import type { Metadata } from "next";
import { FormPengaturan } from "@/components/transaksi/admin/FormPengaturan";
import { repoPengaturan } from "@/lib/repo/pengaturan";

export const metadata: Metadata = { title: "Pengaturan" };

export default async function Page() {
  const [p, regions, tarif] = await Promise.all([repoPengaturan.get(), repoPengaturan.regions(), repoPengaturan.tarif()]);
  return <FormPengaturan p={p} regions={regions} tarif={tarif} />;
}
