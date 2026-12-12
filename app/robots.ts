import type { MetadataRoute } from "next";
import { alamatSitus } from "@/lib/situs";

// Halaman pribadi atau transaksi: tidak untuk mesin pencari.
const PRIBADI = ["/admin", "/api/", "/akun", "/masuk", "/daftar", "/pesanan", "/order", "/booking", "/tagihan", "/ongkir", "/berhenti"];

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: PRIBADI }, sitemap: `${alamatSitus}/sitemap.xml` };
}
