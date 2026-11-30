import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormUlar } from "@/components/admin/FormUlar";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Edit ular" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await repo.getUlarAdmin((await params).id);
  if (!u) notFound();
  return <FormUlar ular={u} />;
}
