import type { MetadataRoute } from "next";
import { repo } from "@/lib/repo";
import { alamatSitus } from "@/lib/situs";

// Ular bertambah/disembunyikan dari admin kapan saja.
export const dynamic = "force-dynamic";

const HALAMAN = ["/", "/katalog", "/perawatan", "/kalkulator-gen", "/faq"];

/** Hanya halaman publik. `listUlarPublik` sudah membuang ular yang disembunyikan. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ular = await repo.listUlarPublik();
  return [...HALAMAN, ...ular.map((u) => `/ular/${u.slug}`)].map((p) => ({ url: `${alamatSitus}${p}` }));
}
