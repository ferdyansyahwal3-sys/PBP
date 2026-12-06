import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormUlar } from "@/components/admin/FormUlar";
import { LatarAdmin } from "@/components/admin/LatarAdmin";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Edit ular" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await repo.getUlarAdmin((await params).id);
  if (!u) notFound();
  return <LatarAdmin><FormUlar ular={u} /></LatarAdmin>;
}
