import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HeaderHP } from "@/components/HeaderHP";
import { SembunyiDiHPUlar } from "@/components/SembunyiDiHPUlar";
import { NavBawah } from "@/components/NavBawah";
import { WaProvider } from "@/components/WaContext";
import { repo } from "@/lib/repo";

export default async function TokoLayout({ children }: { children: React.ReactNode }) {
  const s = await repo.getSettingsPublik();
  return (
    <WaProvider wa={s.wa}>
    <div className="latar-halaman">
      <Header wa={s.wa} pesan={s.pesan_wa_default} />
      <HeaderHP />
      <main>{children}</main>
      <SembunyiDiHPUlar><Footer wa={s.wa} instagram={s.instagram} /></SembunyiDiHPUlar>
      <NavBawah wa={s.wa} pesan={s.pesan_wa_default} />
    </div>
    </WaProvider>
  );
}
