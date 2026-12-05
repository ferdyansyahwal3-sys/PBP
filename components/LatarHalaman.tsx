import { Hiasan, type PropsHiasan } from "./Hiasan";

/**
 * Latar baku daun + ular (Revisi 1, U2/M5: semua halaman pembeli wajib punya keduanya, tidak ramai).
 * Tiap halaman boleh mengirim susunannya sendiri lewat `susunan`; tanpa itu dipakai SUSUNAN_BAKU.
 * Batas "tidak ramai": paling banyak 2 cabang daun, 1 ular, dan beberapa daun lepas, semuanya di tepi.
 */
export const SUSUNAN_BAKU: PropsHiasan[] = [
  { jenis: "daun", sisi: "kanan", className: "-right-8 top-4 h-[190px] w-[132px] lg:right-4 lg:top-10 lg:h-[300px] lg:w-[208px]" },
  { jenis: "lepas", className: "-left-6 top-[44%] h-[44px] w-[78px] rotate-[24deg] lg:left-3 lg:top-[38%] lg:h-[60px] lg:w-[106px]" },
  { jenis: "daun", sisi: "kiri", className: "-left-10 bottom-24 h-[170px] w-[118px] lg:bottom-10 lg:left-2 lg:h-[250px] lg:w-[174px]" },
  { jenis: "ular", className: "-right-16 bottom-6 h-[84px] w-[180px] lg:right-0 lg:h-[130px] lg:w-[280px]" },
];

export function LatarHalaman({ children, susunan = SUSUNAN_BAKU }: { children: React.ReactNode; susunan?: PropsHiasan[] }) {
  return (
    <div className="relative isolate overflow-x-clip">
      {susunan.map((h, i) => <Hiasan key={i} {...h} />)}
      {children}
    </div>
  );
}
