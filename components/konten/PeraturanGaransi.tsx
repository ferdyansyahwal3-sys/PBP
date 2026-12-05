import { GARANSI_BAGIAN, GARANSI_PENGANTAR, GARANSI_PENUTUP } from "@/lib/repo/konten-garansi";

/** Menebalkan batas waktu (di poster diberi warna merah). Teksnya tidak diubah. */
function Tonjol({ teks }: { teks: string }) {
  return teks.split(/(3 JAM|1 x 24 JAM|3 x 24 jam)/).map((b, i) => (i % 2 ? <strong key={i} className="font-semibold text-mocha-900">{b}</strong> : b));
}

/** Peraturan Garansi 8 bagian (isi: lib/repo/konten-garansi). Daftar bernomor bergaris tipis, bukan deretan kartu. */
export function PeraturanGaransi({ id = "peraturan-garansi" }: { id?: string }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className="scroll-mt-6">
      <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">Presiden Ball Phyton</p>
      <h2 id={`h-${id}`} className="mt-3 font-display text-[40px] font-medium leading-[.98] lg:text-[56px]">
        Peraturan <em className="text-mocha-500">garansi</em>
      </h2>
      <p className="mt-4 max-w-[560px] text-base leading-[1.65] text-mocha-700 lg:text-lg">{GARANSI_PENGANTAR}</p>

      <ol className="mt-8 grid lg:grid-cols-2 lg:gap-x-14">
        {GARANSI_BAGIAN.map((b) => (
          <li key={b.nomor} className="border-t border-sand py-6">
            <div className="flex items-baseline gap-3">
              <span aria-hidden className="font-display text-[28px] font-medium italic leading-none text-mocha-500">{b.nomor}</span>
              <h3 className="font-display text-[26px] font-semibold leading-tight">{b.judul}</h3>
            </div>
            {b.masa && <p className="mt-3 inline-block rounded-pil border border-sand bg-putih-hangat px-3.5 py-1 text-[13px] font-medium">Berlaku {b.masa}</p>}
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-base leading-[1.65] text-mocha-700 marker:text-mocha-500">
              {b.poin.map((p) => <li key={p}><Tonjol teks={p} /></li>)}
            </ul>
          </li>
        ))}
      </ol>
      <p className="rounded-kartu-hp border border-sand bg-putih-hangat px-5 py-4 text-[15px] leading-[1.65] lg:rounded-kartu lg:px-7 lg:py-5">{GARANSI_PENUTUP}</p>
    </section>
  );
}
