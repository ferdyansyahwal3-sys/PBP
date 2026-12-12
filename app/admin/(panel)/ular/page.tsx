import type { Metadata } from "next";
import { DaftarUlar } from "@/components/admin/DaftarUlar";
import { ringkasKabar } from "@/lib/kabar";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Ular" };

// server action di halaman ini mengirim email satu per satu
export const maxDuration = 60;

export default async function Page() {
  const daftar = await repo.listUlarAdmin();
  // gagal (mis. migrasi 0190 belum jalan) tidak boleh mematikan halaman ular
  const kabar = await ringkasKabar(daftar).catch((e: Error) => { console.error("kabar:", e.message); return null; });
  return <DaftarUlar awal={daftar} kabar={kabar} />;
}
