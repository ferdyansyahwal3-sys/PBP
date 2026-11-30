import type { Metadata } from "next";
import { Segera } from "@/components/Segera";

export const metadata: Metadata = { title: "Lacak pesanan" };
export default function Page() {
  return <Segera judul="Lacak pesanan" isi="Pemesanan lewat web belum dibuka. Sementara itu, tanya stok dan harga lewat WhatsApp." />;
}
