import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { adaSupabase } from "@/lib/repo";
import { klienAdmin } from "@/lib/repo/supabase";
import { BATAS_FOTO, BATAS_VIDEO, BATAS_VIDEO_MB, EKSTENSI, TIPE_FOTO, TIPE_VIDEO } from "@/lib/media";

/** Minta tujuan upload. Browser lalu mengirim file langsung (Supabase: URL bertanda; mock: PUT ke route lokal). */
export async function POST(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  const { type, size } = (await req.json().catch(() => ({}))) as { type?: string; size?: number };
  const foto = !!type && TIPE_FOTO.includes(type);
  const video = !!type && TIPE_VIDEO.includes(type);
  if (!type || !(foto || video)) return NextResponse.json({ error: "Format tidak didukung (jpg, png, webp, mp4, webm)" }, { status: 400 });
  if (typeof size !== "number" || size <= 0 || size > (video ? BATAS_VIDEO : BATAS_FOTO))
    return NextResponse.json({ error: video ? `Video maksimal ${BATAS_VIDEO_MB} MB` : "Foto terlalu besar" }, { status: 400 });

  const nama = `${randomBytes(12).toString("hex")}.${EKSTENSI[type]}`; // nama acak
  if (adaSupabase) {
    const db = await klienAdmin();
    const { data, error } = await db.storage.from("media").createSignedUploadUrl(nama);
    if (error || !data) return NextResponse.json({ error: "Gagal menyiapkan upload" }, { status: 500 });
    const { data: pub } = db.storage.from("media").getPublicUrl(nama);
    return NextResponse.json({ mode: "supabase", path: nama, token: data.token, publicUrl: pub.publicUrl });
  }
  return NextResponse.json({ mode: "mock", uploadUrl: `/api/admin/upload?nama=${nama}`, publicUrl: `/uploads/${nama}` });
}
