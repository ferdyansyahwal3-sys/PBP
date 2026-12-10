export const BATAS_FOTO = 5 * 1024 * 1024; // setelah kompres di browser
export const BATAS_VIDEO_MB = 50; // batas maksimal paket gratis Supabase; samakan dengan bucket media (migrasi 0172) dan pengaturan Storage
export const BATAS_VIDEO = BATAS_VIDEO_MB * 1024 * 1024;
export const TIPE_FOTO = ["image/jpeg", "image/png", "image/webp"];
export const TIPE_VIDEO = ["video/mp4", "video/webm", "video/quicktime"];
export const EKSTENSI: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
  "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov",
};
