import type { Metadata } from "next";
import { DaftarUlar } from "@/components/admin/DaftarUlar";
import { LatarAdmin } from "@/components/admin/LatarAdmin";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Ular" };

export default async function Page() {
  return <LatarAdmin><DaftarUlar awal={await repo.listUlarAdmin()} /></LatarAdmin>;
}
