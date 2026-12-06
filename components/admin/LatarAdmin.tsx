import { Hiasan, type PropsHiasan } from "../Hiasan";

/**
 * Latar daun + ular untuk halaman admin (Revisi 1, keputusan Ferdy 2026-12-06): hanya di tepi,
 * lebih tipis dari halaman publik (lapisan setengah opasitas), tidak di belakang tabel atau form.
 * Tiap halaman boleh mengirim `susunan` sendiri; tanpa itu dipakai SUSUNAN_ADMIN.
 */
export const SUSUNAN_ADMIN: PropsHiasan[] = [
  { jenis: "daun", sisi: "kanan", className: "-right-9 top-0 h-[120px] w-[84px] lg:-right-4 lg:-top-6 lg:h-[120px] lg:w-[84px]" },
  { jenis: "lepas", className: "-left-6 top-[150px] hidden h-[36px] w-[64px] rotate-[24deg] lg:block" },
  { jenis: "ular", className: "-bottom-16 right-0 h-[44px] w-[94px] lg:-bottom-20 lg:h-[72px] lg:w-[154px]" },
];

export function LatarAdmin({ children, susunan = SUSUNAN_ADMIN }: { children: React.ReactNode; susunan?: PropsHiasan[] }) {
  return (
    <div className="relative isolate overflow-x-clip">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-60">
        {susunan.map((h, i) => <Hiasan key={i} {...h} />)}
      </div>
      {children}
    </div>
  );
}
