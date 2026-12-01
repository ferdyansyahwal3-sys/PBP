import type { Metadata } from "next";
import { HalamanForm } from "@/components/transaksi/HalamanForm";

export const metadata: Metadata = { title: "Order", robots: { index: false } };
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ tipe?: string }> };

export default async function Page({ params, searchParams }: Props) {
  const [{ slug }, { tipe }] = await Promise.all([params, searchParams]);
  return <HalamanForm slug={slug} tipe={tipe === "po" ? "po" : "order"} />;
}
