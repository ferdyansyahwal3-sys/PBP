"use server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { endpointSah } from "@/lib/push-host";
import { sesiPembeli } from "@/lib/repo/akun";
import { repoNotif, type JenisLangganan } from "@/lib/repo/notif";

const Skema = z.object({
  endpoint: z.string().max(1000).refine(endpointSah),
  p256dh: z.string().min(20).max(200),
  auth: z.string().min(8).max(100),
});

/** Siapa pemilik langganan selalu ditentukan dari sesi, bukan dari isian browser. null = tidak berhak. */
async function pemilik(jenis: JenisLangganan): Promise<{ user_id: string | null } | null> {
  if (jenis !== "admin" && jenis !== "pembeli") return null; // argumen aksi datang dari browser
  if (jenis === "admin") { await requireAdmin(); return { user_id: null }; }
  const s = await sesiPembeli();
  return s ? { user_id: s.id } : null;
}

export async function cekNotifAksi(jenis: JenisLangganan, endpoint: string): Promise<boolean> {
  const p = await pemilik(jenis);
  if (!p) return false;
  return (await repoNotif.langganan(jenis)).some((l) => l.endpoint === endpoint && l.user_id === p.user_id);
}

export async function simpanNotifAksi(jenis: JenisLangganan, masuk: unknown): Promise<{ ok: boolean }> {
  const p = await pemilik(jenis);
  const x = Skema.safeParse(masuk);
  if (!p || !x.success) return { ok: false };
  await repoNotif.simpanLangganan({ ...x.data, jenis, user_id: p.user_id });
  return { ok: true };
}

export async function hapusNotifAksi(jenis: JenisLangganan, endpoint: string): Promise<void> {
  if (await cekNotifAksi(jenis, endpoint)) await repoNotif.hapusLangganan(endpoint, jenis);
}

export async function aturEmailKabarAksi(aktif: boolean): Promise<{ ok: boolean }> {
  const s = await sesiPembeli();
  if (!s) return { ok: false };
  await repoNotif.aturEmail(s.id, Boolean(aktif));
  return { ok: true };
}
