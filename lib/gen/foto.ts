/**
 * Foto referensi per gen (opsi C, permintaan Ferdy 2026-11-30). Hanya gen yang fotonya benar-benar satu morph tersebut;
 * gen tanpa foto tampil tanpa gambar. Foto dari Wikimedia Commons (lisensi + pencipta tercatat di
 * public/mock/foto/CREDITS.json). Ganti dengan foto PBP sendiri bila sudah ada: cukup ubah berkas ini.
 */
export interface FotoGen {
  file: string;
  pencipta: string;
  lisensi: string;
}

export const FOTO_GEN: Record<string, FotoGen> = {
  Albino: { file: "albino-ball-python.jpg", pencipta: "WingedWolfPsion", lisensi: "CC BY-SA 3.0" },
  "Black Pastel": { file: "black-pastel-ball-python.jpg", pencipta: "Kaorte", lisensi: "CC BY-SA 3.0" },
  "Lavender Albino": { file: "lavender-albino-ball-python.jpg", pencipta: "Kaorte", lisensi: "CC BY-SA 3.0" },
  Pastel: { file: "hatchling-pastel-ball-python.jpg", pencipta: "Eclipse Exotics", lisensi: "CC BY-SA 3.0" },
  Mojave: { file: "juvenilemojaveballpython.jpg", pencipta: "WingedWolfPsion", lisensi: "CC BY-SA 3.0" },
  Piebald: { file: "piebald-pied-ball-python.jpg", pencipta: "Eclipse Exotics", lisensi: "CC BY-SA 3.0" },
  Spider: { file: "spider-morph-ball-python.jpg", pencipta: "WingedWolfPsion", lisensi: "CC BY-SA 3.0" },
  Woma: { file: "woma-morph-ball-python.jpg", pencipta: "Eclipse Exotics", lisensi: "CC BY-SA 3.0" },
  Hypo: { file: "python-regius-hypomelanistic.jpg", pencipta: "WingedWolfPsion", lisensi: "CC BY-SA 3.0" },
};
