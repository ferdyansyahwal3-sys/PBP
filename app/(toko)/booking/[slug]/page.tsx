import type { Metadata } from "next";
import { HalamanForm } from "@/components/transaksi/HalamanForm";

export const metadata: Metadata = { title: "Booking", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <HalamanForm slug={(await params).slug} tipe="booking" />;
}
