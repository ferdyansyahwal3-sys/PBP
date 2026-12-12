import { TombolPasang } from "@/components/akun/PopupPasang";
import { FormPengaturan } from "@/components/transaksi/admin/FormPengaturan";
import { TabBookingPO } from "@/components/admin/pengaturan/TabBookingPO";
import { TabNotifikasi } from "@/components/admin/pengaturan/TabNotifikasi";
import { TabPenahanan } from "@/components/admin/pengaturan/TabPenahanan";
import { TabPenyimpanan } from "@/components/admin/pengaturan/TabPenyimpanan";
import { TabTampilan } from "@/components/admin/pengaturan/TabTampilan";
import { kunciPush } from "@/lib/push";
import { repo } from "@/lib/repo";
import { repoPengaturan } from "@/lib/repo/pengaturan";

/** Dipakai halaman ini dan versi popup di @modal. */
export async function IsiPengaturan({ popup = false }: { popup?: boolean }) {
  const [p, tarif, profil, { tema_tampilan }] = await Promise.all([repoPengaturan.get(), repoPengaturan.tarif(), repoPengaturan.profil(), repo.getSettingsPublik()]);
  // Tab kelompok I (Booking & PO, Penahanan, Tampilan) ada di components/admin/pengaturan.
  const tabLain = [
    { id: "booking", label: "Booking & PO", nilai: `${p.booking_maks_hari} hari`, isi: <TabBookingPO awal={{ dp_opsi: p.dp_opsi, po_dp_persen: p.po_dp_persen, biaya_makan_mingguan: p.biaya_makan_mingguan, booking_maks_hari: p.booking_maks_hari }} /> },
    { id: "penahanan", label: "Penahanan", nilai: `${p.tahan_jam} jam`, isi: <TabPenahanan awal={p.tahan_jam} /> },
    { id: "tampilan", label: "Tampilan", nilai: { konsep3: "Konsep 1", konsep4: "Konsep 2", konsep5: "Konsep 3" }[tema_tampilan], isi: <TabTampilan awal={tema_tampilan} /> },
    { id: "notifikasi", label: "Notifikasi", nilai: "Di HP ini", isi: <TabNotifikasi kunci={kunciPush()} /> },
    { id: "pasang", label: "Pasang di layar utama", nilai: "", isi: (
      <div className="flex flex-col items-start gap-4">
        <p className="text-[15px] leading-[1.6] text-mocha-700">Taruh admin PBP di layar utama supaya terbuka seperti aplikasi. Di iPhone, ini wajib supaya notifikasi bisa dinyalakan.</p>
        <TombolPasang admin />
      </div>
    ) },
    { id: "penyimpanan", label: "Penyimpanan", nilai: "Berkas yatim", isi: <TabPenyimpanan /> },
  ];
  return <FormPengaturan profil={profil} p={p} tarif={tarif} tabLain={tabLain} popup={popup} />;
}
