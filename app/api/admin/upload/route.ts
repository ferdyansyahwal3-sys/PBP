import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { adaSupabase } from "@/lib/repo";
import { BATAS_VIDEO, EKSTENSI } from "@/lib/media";

/** Tujuan upload untuk mode mock (dev): simpan ke public/uploads. Mati bila Supabase terisi. */
export async function PUT(req: Request) {
  if (adaSupabase) return NextResponse.json({ error: "Tidak tersedia" }, { status: 404 });
  if (!(await getAdmin())) return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  const nama = new URL(req.url).searchParams.get("nama") ?? "";
  const ext = nama.split(".").pop() ?? "";
  if (!/^[a-f0-9]{24}\.[a-z0-9]+$/.test(nama) || !Object.values(EKSTENSI).includes(ext))
    return NextResponse.json({ error: "Nama tidak valid" }, { status: 400 });
  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length === 0 || buf.length > BATAS_VIDEO) return NextResponse.json({ error: "Ukuran tidak valid" }, { status: 400 });
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, nama), buf);
  return NextResponse.json({ ok: true });
}
