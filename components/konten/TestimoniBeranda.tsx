import { getScreenshot, getTestimoni } from "@/lib/repo/konten";
import { JudulBagian } from "./JudulBagian";
import { TestimoniGeser } from "./TestimoniGeser";
import { TestimoniScreenshot } from "./TestimoniScreenshot";

/** Bagian Beranda: testimoni geser. Kosong → tidak tampil (tidak ada testimoni karangan). Dipasang chat web utama. */
export async function TestimoniBeranda() {
  const [t, ss] = await Promise.all([getTestimoni(), getScreenshot()]);
  if (t.length === 0 && ss.length === 0) return null;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-14 lg:px-10 lg:pt-[88px]" aria-label="Testimoni">
      <JudulBagian eyebrow="Testimoni">Kata <em className="text-mocha-500">pembeli</em>.</JudulBagian>
      {t.length > 0 && <TestimoniGeser items={t.map((x) => ({ id: x.id, nama: x.nama, kota: x.kota, isi: x.isi!, foto_url: x.foto_url }))} />}
      {ss.length > 0 && <TestimoniScreenshot items={ss.map((x) => ({ id: x.id, nama: x.nama, url: x.foto_url! }))} />}
    </section>
  );
}
