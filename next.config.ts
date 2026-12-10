import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
  // folder build terpisah untuk dua server dev berdampingan (pratinjau dua tema); bawaan tetap `.next`
  distDir: process.env.PBP_DIST_DIR ?? ".next",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    qualities: [75, 85],
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  experimental: {
    serverActions: { bodySizeLimit: "2mb" }, // aksi form hanya membawa teks dan URL; file tidak lewat sini
    // proxy.ts menjaga /api/admin; tanpa ini upload mock (dev) terpotong di 10 MB. Mode Supabase mengirim file langsung ke storage.
    proxyClientMaxBodySize: "55mb",
  },
};

export default nextConfig;
