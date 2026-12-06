import type { Metadata } from "next";
import { LatarAdmin } from "@/components/admin/LatarAdmin";
import { FormUlar } from "@/components/admin/FormUlar";

export const metadata: Metadata = { title: "Tambah ular" };
export default function Page() {
  return <LatarAdmin><FormUlar /></LatarAdmin>;
}
