import type { MetadataRoute } from "next";

/** M6: supaya web bisa ditaruh di layar utama dan terbuka seperti aplikasi. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Presiden Ball Python",
    short_name: "PBP",
    description: "Ball python pilihan, langsung dari breeder. Order, booking, atau PO lewat web.",
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FBF3E4",
    theme_color: "#FBF3E4",
    icons: [
      { src: "/ikon/ikon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/ikon/ikon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/ikon/ikon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
