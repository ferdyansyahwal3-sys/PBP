import { Hiasan } from "@/components/Hiasan";

/** Banner judul halaman admin, gaya sama dengan banner Dashboard (kaca karamel + daun dan ular). */
export function KepalaHalaman({ children }: { children: React.ReactNode }) {
  return (
    <header className="d-banner relative isolate overflow-hidden p-6 lg:p-8">
      <Hiasan jenis="daun" sisi="kanan" className="!right-[-30px] !top-[-20px] !h-[200px] !w-[140px] !text-[var(--d-daun)] !opacity-[.22] lg:!right-24 lg:!h-[260px] lg:!w-[180px]" />
      <Hiasan jenis="ular" className="!hidden lg:!block !bottom-3 !right-8 !h-[90px] !w-[194px] !text-[var(--d-daun)] !opacity-[.24]" />
      {children}
    </header>
  );
}
