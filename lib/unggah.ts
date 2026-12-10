"use client";
import { BATAS_VIDEO, BATAS_VIDEO_MB, TIPE_FOTO, TIPE_VIDEO } from "./media";
import { klienBrowser } from "./supabase-browser";

/** Kecilkan foto di browser (maks 1600px) dan ubah ke webp/jpeg sebelum upload. */
export async function kompresFoto(file: File): Promise<Blob> {
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Foto tidak bisa dibaca. Pakai jpg, png, atau webp.");
  }
  const skala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * skala);
  c.height = Math.round(bmp.height * skala);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  const ke = (tipe: string, q: number) => new Promise<Blob | null>((r) => c.toBlob(r, tipe, q));
  const webp = await ke("image/webp", 0.85);
  const hasil = webp && webp.type === "image/webp" ? webp : await ke("image/jpeg", 0.86);
  if (!hasil) throw new Error("Gagal memproses foto");
  return hasil;
}

/** Ambil satu bingkai video sebagai poster (jpeg). */
export function posterVideo(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.muted = true; v.playsInline = true; v.preload = "metadata"; v.src = url;
    const beres = (e?: string) => { URL.revokeObjectURL(url); if (e) reject(new Error(e)); };
    v.onerror = () => beres("Video tidak bisa dibaca");
    v.onloadedmetadata = () => { v.currentTime = Math.min(0.3, (v.duration || 1) / 2); };
    v.onseeked = () => {
      const skala = Math.min(1, 800 / Math.max(v.videoWidth, v.videoHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(v.videoWidth * skala); c.height = Math.round(v.videoHeight * skala);
      c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
      c.toBlob((b) => { beres(); if (b) resolve(b); else reject(new Error("Gagal membuat poster")); }, "image/jpeg", 0.8);
    };
  });
}

/** Minta tujuan upload ke server lalu kirim berkas. Mengembalikan URL publik. */
export async function unggah(blob: Blob, onProgress?: (p: number) => void): Promise<string> {
  const res = await fetch("/api/admin/upload-url", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: blob.type, size: blob.size }),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(j.error ?? "Gagal menyiapkan upload");
  if (j.mode === "supabase") {
    const { error } = await klienBrowser().storage.from("media").uploadToSignedUrl(j.path, j.token, blob, { contentType: blob.type });
    if (error) throw new Error("Upload gagal");
    onProgress?.(1);
    return j.publicUrl;
  }
  await new Promise<void>((ok, gagal) => {
    const x = new XMLHttpRequest();
    x.open("PUT", j.uploadUrl);
    x.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    x.onload = () => (x.status < 300 ? ok() : gagal(new Error("Upload gagal")));
    x.onerror = () => gagal(new Error("Upload gagal. Cek koneksi."));
    x.send(blob);
  });
  return j.publicUrl;
}

export function cekBerkas(file: File): string | null {
  if (TIPE_VIDEO.includes(file.type)) return file.size > BATAS_VIDEO ? `${file.name}: video maksimal ${BATAS_VIDEO_MB} MB (ukuranmu ${(file.size / 1024 / 1024).toFixed(1)} MB)` : null;
  if (TIPE_FOTO.includes(file.type) || file.type === "image/heic") return null;
  return `${file.name}: format tidak didukung`;
}
