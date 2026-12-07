import { FormPengaturan } from "@/components/transaksi/admin/FormPengaturan";
import { TabBookingPO } from "@/components/admin/pengaturan/TabBookingPO";
import { TabPenahanan } from "@/components/admin/pengaturan/TabPenahanan";
import { TabTampilan } from "@/components/admin/pengaturan/TabTampilan";
import { repo } from "@/lib/repo";
import { repoPengaturan } from "@/lib/repo/pengaturan";

/** Dipakai halaman ini dan versi popup di @modal. */
export async function IsiPengaturan({ popup = false }: { popup?: boolean }) {
  const [p, tarif, profil] = await Promise.all([repoPengaturan.get(), repoPengaturan.tarif(), repoPengaturan.profil()]);
  const { tema_tampilan } = await repo.getSettingsPublik();
  // Tab kelompok I (Booking & PO, Penahanan, Tampilan) ada di components/admin/pengaturan.
  const tabLain = [
    { id: "booking", label: "Booking & PO", nilai: `${p.booking_maks_hari} hari`, isi: <TabBookingPO awal={{ dp_opsi: p.dp_opsi, po_dp_persen: p.po_dp_persen, biaya_makan_mingguan: p.biaya_makan_mingguan, booking_maks_hari: p.booking_maks_hari }} /> },
    { id: "penahanan", label: "Penahanan", nilai: `${p.tahan_jam} jam`, isi: <TabPenahanan awal={p.tahan_jam} /> },
    { id: "tampilan", label: "Tampilan", nilai: tema_tampilan === "konsep4" ? "Konsep 4" : "Konsep 3", isi: <TabTampilan awal={tema_tampilan} /> },
  ];
  return <FormPengaturan profil={profil} p={p} tarif={tarif} tabLain={tabLain} popup={popup} />;
}
