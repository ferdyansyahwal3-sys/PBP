import type { UlarPublik } from "@/lib/types";

/** Kartu unggulan K4 = ular unggulan nomor 1; kosong → Ready terbaru (PRD §4.2). Sudah ditangani `pilihUnggulan(semua)[0]`. */

/** Kartu "Baru masuk" = ular Ready terbaru yang bukan ular unggulan. Tidak ada → kartu tidak ditampilkan. */
export function pilihBaruMasuk(semua: UlarPublik[], unggulan?: UlarPublik): UlarPublik | undefined {
  return semua
    .filter((u) => u.status.kode === "ready" && u.id !== unggulan?.id)
    .sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada))[0];
}
