import { FotoKosong } from "./FotoKosong";

/** Keadaan kosong daftar ular (Beranda dan Katalog). */
export function Kosong({ judul, isi, children }: { judul: string; isi: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto mt-10 flex max-w-[360px] flex-col items-center gap-3 text-center">
      <div className="h-24 w-24 overflow-hidden rounded-full"><FotoKosong teks={false} /></div>
      <p className="font-display text-[28px] font-semibold leading-tight">{judul}</p>
      <p className="text-mocha-700">{isi}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}
