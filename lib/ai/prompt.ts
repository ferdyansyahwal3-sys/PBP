/**
 * Prompt tetap Analisis AI (PRD §5.7). Hanya nama morph yang masuk, karena hasilnya di-cache per morph
 * dan berisi penjelasan morph secara umum, bukan ular tertentu. Owner yang memutuskan isi akhir.
 */
/** Prompt untuk disalin pemilik toko ke AI lain saat Analisis AI gagal (Revisi 1, S1a): menyebut nama ular. */
export function bangunPromptManual(nama: string, morph: string): string {
  return `${bangunPrompt(morph || nama)}\n\nNama ular di katalog: "${nama}".`;
}

export function bangunPrompt(morph: string): string {
  return [
    "Kamu penulis deskripsi produk untuk toko ball python (Python regius) bernama Presiden Ball Python.",
    `Tulis penjelasan singkat tentang morph: "${morph}".`,
    "",
    "Isi, berurutan, dalam 3–4 paragraf pendek tanpa judul dan tanpa tanda markdown:",
    "1. Ciri visual morph ini secara umum.",
    "2. Sifat atau gen yang menyusunnya dan cara pewarisannya, hanya bila kamu yakin. Bila tidak yakin, tulis bahwa datanya belum pasti.",
    "3. Catatan perawatan yang umum untuk ball python.",
    "4. Gambaran nilai atau kelangkaan di pasar, tanpa menyebut angka harga.",
    "",
    "Aturan:",
    "- Bahasa Indonesia, nada ramah dan sopan seperti penjual yang jujur, sapaan \"kamu\".",
    "- Jangan mengarang klaim kesehatan, silsilah, atau gen untuk ular tertentu. Ini penjelasan morph secara umum.",
    "- Jangan menjanjikan hasil breeding, jangan memakai kata berlebihan, jangan memakai emoji atau tanda seru beruntun.",
    "- Bila nama morph tidak kamu kenali, katakan terus terang bahwa informasinya terbatas dan sarankan pemilik toko melengkapi sendiri.",
    "- Maksimal 180 kata.",
  ].join("\n");
}
