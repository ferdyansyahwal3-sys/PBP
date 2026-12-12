import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { repo } from "@/lib/repo";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

// Data berubah dari admin kapan saja: jangan di-prerender statis.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100"),
  title: { default: "Presiden Ball Python", template: "%s · Presiden Ball Python" },
  description: "Ball python pilihan, langsung dari breeder. Order, booking, atau PO lewat web.",
  icons: { icon: "/ikon/ikon-192.png", apple: "/ikon/apple-180.png" },
  appleWebApp: { title: "PBP" },
  verification: { google: "F6AKx_Y7x3MQ_nQBt6JZn6CDnhrUADpu_XWfBNk3o1k" },
};

export const viewport: Viewport = { themeColor: "#FBF3E4" };

// Tema dibaca di server dari settings.tema_tampilan → data-tema di <html> (tanpa flash, tanpa deploy ulang).
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { tema_tampilan } = await repo.getSettingsPublik();
  return (
    <html lang="id" data-tema={tema_tampilan} className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
