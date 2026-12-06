import type { Metadata } from "next";
import { FormPengaturan } from "@/components/transaksi/admin/FormPengaturan";
import { TabBookingPO } from "@/components/admin/pengaturan/TabBookingPO";
import { TabPenahanan } from "@/components/admin/pengaturan/TabPenahanan";
import { TabTampilan } from "@/components/admin/pengaturan/TabTampilan";
import { repo } from "@/lib/repo";
import { repoPengaturan } from "@/lib/repo/pengaturan";

export const metadata: Metadata = { title: "Pengaturan" };

export default async function Page() {
  const [p, regions, tarif] = await Promise.all([repoPengaturan.get(), repoPengaturan.regions(), repoPengaturan.tarif()]);
  const { tema_tampilan } = await repo.getSettingsPublik();
  // Tab kelompok I (Booking & PO, Penahanan, Tampilan) ada di components/admin/pengaturan.
  const tabLain = [
    { id: "booking", label: "Booking & PO", isi: <TabBookingPO awal={{ dp_opsi: p.dp_opsi, po_dp_persen: p.po_dp_persen, biaya_makan_mingguan: p.biaya_makan_mingguan, booking_maks_hari: p.booking_maks_hari }} /> },
    { id: "penahanan", label: "Penahanan", isi: <TabPenahanan awal={p.tahan_jam} /> },
    { id: "tampilan", label: "Tampilan", isi: <TabTampilan awal={tema_tampilan} /> },
  ];
  return <FormPengaturan p={p} regions={regions} tarif={tarif} tabLain={tabLain} />;
}
