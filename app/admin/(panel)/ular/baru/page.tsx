import type { Metadata } from "next";
import { FormUlar } from "@/components/admin/FormUlar";

export const metadata: Metadata = { title: "Tambah ular" };
export default function Page() {
  return <FormUlar />;
}
