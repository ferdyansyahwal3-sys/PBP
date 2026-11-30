import { getGaleriTerkirim } from "@/lib/repo/konten";
import { GridGaleri } from "./GridGaleri";
import { JudulBagian } from "./JudulBagian";

/** Bagian Beranda: galeri "sudah terkirim" (maks 8 foto). Kosong → tidak tampil. Dipasang chat web utama. */
export async function GaleriTerkirim({ maks = 8 }: { maks?: number }) {
  const g = (await getGaleriTerkirim()).slice(0, maks);
  if (g.length === 0) return null;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-14 lg:px-10 lg:pt-[88px]" aria-label="Galeri sudah terkirim">
      <JudulBagian eyebrow="Galeri">Sudah <em className="text-mocha-500">terkirim</em>.</JudulBagian>
      <GridGaleri foto={g.map((x) => ({ id: x.id, url: x.foto_url!, keterangan: `Ular terkirim ke ${x.nama}${x.kota ? `, ${x.kota}` : ""}` }))} />
    </section>
  );
}
