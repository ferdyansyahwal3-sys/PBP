import Image from "next/image";
import { FotoKosong } from "@/components/FotoKosong";
import { daftarPakan, formatJenisPakan } from "@/lib/ular-info";
import type { Induk, JenisPakan, Pakan } from "@/lib/types";

/** Halaman ular: keterangan makan (hanya yang dipilih) dan indukan (Revisi 1, L1). Bagian kosong tidak tampil. */
export function InfoIndukPakan({ pakan, jenisPakan, betina, jantan }: { pakan: Pakan; jenisPakan: JenisPakan[]; betina: Induk | null; jantan: Induk[] }) {
  const jenis = formatJenisPakan(jenisPakan);
  const makan: [string, string][] = [...(jenis ? [["Jenis", jenis] as [string, string]] : []), ...daftarPakan(pakan)];
  const induk: [string, Induk][] = [
    ...(betina ? [["Betina", betina] as [string, Induk]] : []),
    ...jantan.map((j, i) => [jantan.length > 1 ? `Jantan ${i + 1}` : "Jantan", j] as [string, Induk]),
  ];
  return (
    <>
      {makan.length > 0 && (
        <section className="mt-6" aria-labelledby="makan">
          <h2 id="makan" className="font-display text-2xl font-semibold">Makan</h2>
          <dl className="mt-2 border-t border-sand">
            {makan.map(([jenis, ukuran]) => (
              <div key={jenis} className="flex justify-between gap-4 border-b border-sand py-2.5 text-[15px]">
                <dt className="text-mocha-700">{jenis}</dt>
                <dd className="text-right font-medium">{ukuran}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {induk.length > 0 && (
        <section className="mt-6" aria-labelledby="induk">
          <h2 id="induk" className="font-display text-2xl font-semibold">Indukan</h2>
          <ul className="mt-2 border-t border-sand">
            {induk.map(([peran, i]) => (
              <li key={peran} className="flex items-center gap-4 border-b border-sand py-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-sand">
                  {i.foto_url ? <Image src={i.foto_url} alt={`Foto indukan ${i.nama}`} fill sizes="64px" className="object-cover" /> : <FotoKosong teks={false} />}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-mocha-700">{peran}</p>
                  <p className="break-words text-base font-semibold leading-tight">{i.nama}</p>
                  {i.morph && <p className="break-words text-sm text-mocha-700">{i.morph}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
