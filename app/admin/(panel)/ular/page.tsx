import type { Metadata } from "next";
import { DaftarUlar } from "@/components/admin/DaftarUlar";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Ular" };

export default async function Page() {
  return <DaftarUlar awal={await repo.listUlarAdmin()} />;
}
