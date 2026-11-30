import { NavAdmin } from "@/components/admin/NavAdmin";
import { keluar, requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  async function keluarAksi() {
    "use server";
    await keluar();
    redirect("/admin/masuk");
  }
  return (
    <>
      <NavAdmin keluar={keluarAksi} />
      <main className="px-5 pb-[120px] pt-8 lg:ml-[248px] lg:px-10 lg:pb-12">{children}</main>
    </>
  );
}
