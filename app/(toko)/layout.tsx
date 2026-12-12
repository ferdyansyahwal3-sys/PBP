import { cookies } from "next/headers";
import { GerbangAkun } from "@/components/akun/GerbangAkun";
import { PopupPasang } from "@/components/akun/PopupPasang";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HeaderHP } from "@/components/HeaderHP";
import { SembunyiDiHPUlar } from "@/components/SembunyiDiHPUlar";
import { NavBawah } from "@/components/NavBawah";
import { WaProvider } from "@/components/WaContext";
import { COOKIE_PASANG } from "@/lib/akun-cookie";
import { PopupNotif } from "@/components/notif/PopupNotif";
import { kunciPush } from "@/lib/push";
import { sesiPembeli } from "@/lib/repo/akun";
import { repo } from "@/lib/repo";

export default async function TokoLayout({ children }: { children: React.ReactNode }) {
  const s = await repo.getSettingsPublik();
  const pasang = (await cookies()).has(COOKIE_PASANG);
  // notifikasi HP pembeli butuh akun, jadi ajakannya hanya untuk yang sudah masuk
  const kunci = kunciPush();
  const pembeli = kunci ? await sesiPembeli().catch(() => null) : null;
  return (
    <WaProvider wa={s.wa}>
    <div className="latar-halaman">
      <Header wa={s.wa} pesan={s.pesan_wa_default} />
      <HeaderHP />
      <main>{children}</main>
      <SembunyiDiHPUlar><Footer wa={s.wa} instagram={s.instagram} /></SembunyiDiHPUlar>
      <NavBawah wa={s.wa} pesan={s.pesan_wa_default} />
      {/* akun pembeli (Revisi 1 E): popup wajib setelah bayar; panduan pasang saat pertama buka web dan setelah daftar */}
      <GerbangAkun wa={s.wa} />
      <PopupPasang tawarkan={pasang} />
      {kunci && pembeli && <PopupNotif jenis="pembeli" kunci={kunci} />}
    </div>
    </WaProvider>
  );
}
