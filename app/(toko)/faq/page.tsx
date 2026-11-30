import type { Metadata } from "next";
import { Segera } from "@/components/Segera";

export const metadata: Metadata = { title: "FAQ" };
export default function Page() {
  return <Segera judul="FAQ" isi="Pertanyaan umum soal garansi, pengiriman, pembayaran, dan aturan booking akan tampil di sini." />;
}
