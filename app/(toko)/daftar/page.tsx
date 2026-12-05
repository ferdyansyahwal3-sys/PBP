import type { Metadata } from "next";
import { HalamanMasuk } from "@/components/akun/HalamanMasuk";

export const metadata: Metadata = { title: "Daftar", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ lanjut?: string; galat?: string }> }) {
  return <HalamanMasuk mode="daftar" {...await searchParams} />;
}
