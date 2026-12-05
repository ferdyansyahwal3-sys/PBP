import type { PropsHiasan } from "@/components/Hiasan";
import { LatarHalaman } from "@/components/LatarHalaman";

/** Latar daun + ular (U2/M5) untuk halaman masuk, daftar, dan akun. Isi diberi ruang bawah untuk ularnya. */
const FORM: PropsHiasan[] = [
  { jenis: "daun", sisi: "kanan", className: "-right-10 top-1 h-[170px] w-[118px] lg:right-6 lg:top-8 lg:h-[300px] lg:w-[208px]" },
  { jenis: "daun", sisi: "kiri", className: "-left-12 bottom-24 h-[170px] w-[118px] lg:left-4 lg:bottom-6 lg:h-[270px] lg:w-[188px]" },
  { jenis: "lepas", className: "-left-5 top-[40%] h-[40px] w-[70px] rotate-[20deg] lg:left-[12%] lg:h-[54px] lg:w-[96px]" },
  { jenis: "ular", className: "right-1 bottom-2 h-[66px] w-[140px] lg:right-4 lg:h-[130px] lg:w-[280px]" },
];
const AKUN: PropsHiasan[] = [
  { jenis: "daun", sisi: "kanan", className: "-right-10 top-2 h-[170px] w-[118px] lg:right-2 lg:top-4 lg:h-[250px] lg:w-[174px]" },
  { jenis: "lepas", className: "-left-6 top-[52%] h-[40px] w-[70px] rotate-[-18deg] lg:left-4 lg:h-[56px] lg:w-[100px]" },
  { jenis: "daun", sisi: "kiri", className: "-left-12 bottom-32 h-[170px] w-[118px] lg:hidden xl:block xl:-left-6 xl:bottom-10 xl:h-[250px] xl:w-[174px]" },
  { jenis: "ular", className: "right-1 bottom-2 h-[66px] w-[140px] lg:right-2 lg:h-[120px] lg:w-[260px]" },
];

export function LatarAkun({ jenis = "form", children }: { jenis?: "form" | "akun"; children: React.ReactNode }) {
  return <LatarHalaman susunan={jenis === "akun" ? AKUN : FORM}>{children}</LatarHalaman>;
}
