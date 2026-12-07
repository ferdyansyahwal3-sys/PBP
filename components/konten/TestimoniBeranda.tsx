import { getTestimoni } from "@/lib/repo/konten";
import { JudulBagian } from "./JudulBagian";
import { TestimoniGeser } from "./TestimoniGeser";

/** Bagian Beranda: screenshot chat WA dari pembeli, geser. Kosong → tidak tampil (tidak ada testimoni karangan). */
export async function TestimoniBeranda() {
  const t = await getTestimoni();
  if (t.length === 0) return null;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-14 lg:px-10 lg:pt-[88px]" aria-label="Testimoni">
      <JudulBagian eyebrow="Testimoni">Kata <em className="text-mocha-500">pembeli</em>.</JudulBagian>
      <TestimoniGeser items={t.map((x) => ({ id: x.id, nama: x.nama, kota: x.kota, url: x.foto_url! }))} />
    </section>
  );
}
