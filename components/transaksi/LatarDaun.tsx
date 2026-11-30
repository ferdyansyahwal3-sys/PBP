import { Hiasan } from "@/components/Hiasan";

/** Hiasan daun halus di tepi halaman transaksi (permintaan Ferdy: seperti halaman utama/ular). Tetap di belakang konten. */
export function LatarDaun({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate overflow-x-clip">
      <Hiasan jenis="daun" className="-right-8 top-4 h-[190px] w-[132px] lg:-scale-x-100 lg:right-4 lg:top-10 lg:h-[300px] lg:w-[208px]" />
      <Hiasan jenis="lepas" className="-left-6 top-[44%] h-[44px] w-[78px] rotate-[24deg] lg:left-3 lg:top-[38%] lg:h-[60px] lg:w-[106px]" />
      <Hiasan jenis="daun" className="-left-10 bottom-24 h-[170px] w-[118px] -scale-x-100 lg:scale-x-100 lg:bottom-10 lg:left-2 lg:h-[250px] lg:w-[174px]" />
      {children}
    </div>
  );
}
