import { LatarHalaman, SUSUNAN_BAKU } from "@/components/LatarHalaman";

/** Latar halaman transaksi. Susunannya masih tanpa ular; desain khususnya dikerjakan Revisi 1 kelompok D. */
const SUSUNAN = SUSUNAN_BAKU.filter((h) => h.jenis !== "ular");

export function LatarDaun({ children }: { children: React.ReactNode }) {
  return <LatarHalaman susunan={SUSUNAN}>{children}</LatarHalaman>;
}
