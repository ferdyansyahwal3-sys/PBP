import { PopupPasang } from "@/components/akun/PopupPasang";
import { PopupNotif } from "@/components/notif/PopupNotif";
import { kunciPush } from "@/lib/push";
import { NavAdmin } from "@/components/admin/NavAdmin";
import { LatarHalaman } from "@/components/LatarHalaman";
import type { PropsHiasan } from "@/components/Hiasan";
import { keluar, requireAdmin } from "@/lib/auth";
import { repoTransaksi } from "@/lib/repo/transaksi";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import "@/components/admin/dashboard/dashboard.css";

/**
 * Latar admin (keputusan Ferdy 2026-12-06): daun + ular hanya di tepi, lebih tipis dari halaman pembeli (opasitas ±7% vs 13%).
 * Hiasan berada di belakang konten (-z-10) dan kartu/tabel/form berlatar solid, jadi tidak pernah tampil di bawahnya.
 */
const TIPIS = "!text-[var(--d-daun)] !opacity-[.14]";
const LATAR_ADMIN: PropsHiasan[] = [
  { jenis: "daun", sisi: "kanan", className: `${TIPIS} -right-10 top-2 h-[150px] w-[104px] lg:right-0 lg:top-6 lg:h-[240px] lg:w-[166px]` },
  { jenis: "daun", sisi: "kiri", className: `${TIPIS} -left-12 bottom-28 h-[130px] w-[90px] lg:bottom-6 lg:left-2 lg:h-[210px] lg:w-[146px]` },
];

export default async function PanelLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  await requireAdmin();
  async function keluarAksi() {
    "use server";
    await keluar();
    redirect("/admin/masuk");
  }
  const tab = await repoTransaksi.hitungTab();
  const kunci = kunciPush();
  const mode = (await cookies()).get("pbp_adm_mode")?.value === "terang" ? "terang" : "gelap";
  return (
    <div data-adm-mode={mode}>
      <NavAdmin keluar={keluarAksi} badge={{ "/admin/transaksi": tab.menunggu }} />
      <main className="lg:ml-[248px]">
        <div className="adm-latar adm-isi min-h-screen px-5 pb-[120px] pt-8 lg:px-10 lg:pb-12">
          <LatarHalaman susunan={LATAR_ADMIN}>{children}</LatarHalaman>
        </div>
      </main>
      {modal}
      <PopupPasang jenis="admin" />
      {kunci && <PopupNotif jenis="admin" kunci={kunci} />}
    </div>
  );
}
