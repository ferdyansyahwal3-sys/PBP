import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { getAdmin } from "@/lib/auth";
import { FormMasuk } from "./FormMasuk";

export const metadata: Metadata = { title: "Masuk" };

export default async function Masuk() {
  if (await getAdmin()) redirect("/admin/ular");
  return (
    <main className="mx-auto flex min-h-screen max-w-[420px] flex-col justify-center px-5 py-12">
      <Logo tinggi={34} />
      <h1 className="mt-10 font-display text-[36px] font-semibold leading-none">Masuk admin</h1>
      <p className="mt-2 text-mocha-700">Khusus pengelola toko.</p>
      <FormMasuk />
    </main>
  );
}
