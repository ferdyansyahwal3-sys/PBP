import type { Metadata } from "next";
import { IsiPengaturan } from "./IsiPengaturan";

export const metadata: Metadata = { title: "Pengaturan" };

export default function Page() {
  // `d2` = latar halaman D2 di belakang popup (saat dibuka langsung dari URL).
  return <><div className="d2" /><IsiPengaturan /></>;
}
