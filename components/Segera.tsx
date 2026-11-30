import Link from "next/link";

/** Halaman yang baru dibuka di fase berikutnya (PRD §9): jujur, bukan konten karangan. */
export function Segera({ judul, isi }: { judul: string; isi: string }) {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-8 pt-12 lg:px-10 lg:pt-20">
      <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">Segera hadir</p>
      <h1 className="mt-3 font-display text-[44px] font-medium leading-[.95] lg:text-[64px]">{judul}</h1>
      <p className="mt-4 max-w-[480px] text-base leading-[1.65] text-mocha-700">{isi}</p>
      <Link href="/katalog" className="tombol-tekan mt-8 inline-block rounded-pil px-8 py-[17px] text-base font-medium text-krem" style={{ background: "var(--g-tombol)" }}>
        Lihat katalog
      </Link>
    </section>
  );
}
