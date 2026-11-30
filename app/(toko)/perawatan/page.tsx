import type { Metadata } from "next";
import { Segera } from "@/components/Segera";

export const metadata: Metadata = { title: "Cara merawat ular" };
// Isi artikel dikerjakan kelompok C (PEMBAGIAN-KERJA.md); ini placeholder jujur.
export default function Page() {
  return <Segera judul="Cara merawat ular" isi="Panduan kandang, suhu dan kelembapan, pakan, ganti kulit, dan tanda sakit akan tampil di sini. Sementara itu, tanya langsung lewat WhatsApp." />;
}
