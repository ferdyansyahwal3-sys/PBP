/**
 * Foto referensi per gen (opsi C, permintaan Ferdy 2026-11-30). Hanya gen yang fotonya benar-benar satu morph tersebut;
 * gen tanpa foto tampil tanpa gambar. Foto dari Wikimedia Commons (lisensi + pencipta tercatat di
 * public/mock/foto/CREDITS.json). Ganti dengan foto PBP sendiri bila sudah ada: cukup ubah berkas ini.
 */
export interface FotoGen {
  /** Path publik berkas foto. */
  src: string;
  /** Foto Wikimedia punya kredit; foto PBP sendiri (bila nanti dipakai) tidak perlu. */
  kredit?: { pencipta: string; lisensi: string };
}

const wiki = (file: string, pencipta: string): FotoGen => ({
  src: `/mock/foto/${file}`,
  kredit: { pencipta, lisensi: "CC BY-SA 3.0" },
});

export const FOTO_GEN: Record<string, FotoGen> = {
  Albino: wiki("albino-ball-python.jpg", "WingedWolfPsion"),
  "Black Pastel": wiki("black-pastel-ball-python.jpg", "Kaorte"),
  "Lavender Albino": wiki("lavender-albino-ball-python.jpg", "Kaorte"),
  Pastel: wiki("hatchling-pastel-ball-python.jpg", "Eclipse Exotics"),
  Mojave: wiki("juvenilemojaveballpython.jpg", "WingedWolfPsion"),
  Piebald: wiki("piebald-pied-ball-python.jpg", "Eclipse Exotics"),
  Spider: wiki("spider-morph-ball-python.jpg", "WingedWolfPsion"),
  Woma: wiki("woma-morph-ball-python.jpg", "Eclipse Exotics"),
  Hypo: wiki("python-regius-hypomelanistic.jpg", "WingedWolfPsion"),
};
