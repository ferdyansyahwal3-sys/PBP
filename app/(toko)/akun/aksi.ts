"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { tujuanAman } from "@/lib/akun-tujuan";
import { adaSupabase } from "@/lib/repo/index-mode";
import { googleAktif, repoAkun, sesiPembeli } from "@/lib/repo/akun";
import { jadiProfil, KOLOM_PROFIL } from "@/lib/repo/akun-types";
import { batasi, ipKlien } from "@/lib/repo/ratelimit";

export type StatusForm = { error?: string; info?: string; ok?: boolean; nama?: string; email?: string } | undefined;

const email = z.string().trim().toLowerCase().email("Format email belum benar").max(120);
const SkemaDaftar = z.object({
  nama: z.string().trim().min(2, "Isi nama lengkap").max(80),
  email,
  password: z.string().min(8, "Password minimal 8 karakter").max(72, "Password terlalu panjang"),
});
const SkemaMasuk = z.object({ email, password: z.string().min(1, "Isi password").max(72) });
const TERLALU = "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";

const teks = (d: FormData, k: string) => String(d.get(k) ?? "");

export async function daftarAksi(_: StatusForm, d: FormData): Promise<StatusForm> {
  const isi = { nama: teks(d, "nama"), email: teks(d, "email") };
  const p = SkemaDaftar.safeParse({ ...isi, password: teks(d, "password") });
  if (!p.success) return { ...isi, error: p.error.issues[0].message };
  if (!batasi(`daftar:${await ipKlien()}`, 8, 600)) return { ...isi, error: TERLALU };
  const h = await repoAkun.daftar(p.data);
  if (!h.ok) {
    if (h.konfirmasi) return { ...isi, info: h.error };
    if (!h.terdaftar) return { ...isi, error: h.error };
    // tidak ada tombol "masuk" di form ini: email lama + password yang benar langsung disambungkan
    if (!batasi(`masuk:${p.data.email}`, 8, 600)) return { ...isi, error: TERLALU };
    const m = await repoAkun.masuk(p.data.email, p.data.password);
    if (!m.ok) return { ...isi, error: "Email ini sudah punya akun. Isi password akun itu, atau pakai email lain." };
    redirect(tujuanAman(teks(d, "lanjut")));
  }
  redirect("/"); // akun baru → Beranda, tempat panduan pasang (M6) muncul
}

export async function masukAksi(_: StatusForm, d: FormData): Promise<StatusForm> {
  const isi = { email: teks(d, "email") };
  const p = SkemaMasuk.safeParse({ ...isi, password: teks(d, "password") });
  if (!p.success) return { ...isi, error: p.error.issues[0].message };
  if (!batasi(`masuk:${await ipKlien()}`, 12, 600) || !batasi(`masuk:${p.data.email}`, 8, 600)) return { ...isi, error: TERLALU };
  const h = await repoAkun.masuk(p.data.email, p.data.password);
  if (!h.ok) return { ...isi, error: h.error };
  redirect(tujuanAman(teks(d, "lanjut")));
}

export async function googleAksi(d: FormData): Promise<void> {
  if (!googleAktif()) redirect("/masuk");
  const lanjut = tujuanAman(teks(d, "lanjut"));
  if (!adaSupabase) redirect(`/akun/google-tiruan?lanjut=${encodeURIComponent(lanjut)}`);
  const situs = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100";
  const url = await repoAkun.urlGoogle(`${situs}/akun/oauth?lanjut=${encodeURIComponent(lanjut)}`);
  redirect(url ?? "/masuk?galat=google");
}

export async function googleTiruanAksi(_: StatusForm, d: FormData): Promise<StatusForm> {
  const isi = { nama: teks(d, "nama"), email: teks(d, "email") };
  const p = SkemaDaftar.omit({ password: true }).safeParse(isi);
  if (!p.success) return { ...isi, error: p.error.issues[0].message };
  if (!batasi(`google:${await ipKlien()}`, 12, 600)) return { ...isi, error: TERLALU };
  const h = await repoAkun.googleTiruan(p.data.nama, p.data.email);
  if (!h.ok) return { ...isi, error: h.error };
  redirect(h.baru ? "/" : tujuanAman(teks(d, "lanjut")));
}

export async function keluarAksi(): Promise<void> {
  await repoAkun.keluar();
  redirect("/masuk");
}

const SkemaProfil = z.object({
  nama: z.string().trim().min(2, "Isi nama lengkap").max(80),
  hp: z.string().trim().max(20), email: z.union([z.literal(""), email]),
  provinsi: z.string().trim().max(60), kota: z.string().trim().max(80), kecamatan: z.string().trim().max(80), kelurahan: z.string().trim().max(80),
  jalan: z.string().trim().max(160), rt: z.string().trim().regex(/^\d{0,3}$/, "RT angka"), rw: z.string().trim().regex(/^\d{0,3}$/, "RW angka"),
  kode_pos: z.string().trim().regex(/^(\d{5})?$/, "Kode pos 5 angka"),
});

export async function simpanProfilAksi(_: StatusForm, d: FormData): Promise<StatusForm> {
  const s = await sesiPembeli(); // id selalu dari sesi, tidak pernah dari form
  if (!s) redirect("/masuk");
  const p = SkemaProfil.safeParse(Object.fromEntries(KOLOM_PROFIL.map((k) => [k, teks(d, k)])));
  if (!p.success) return { error: p.error.issues[0].message };
  await repoAkun.simpanProfil(s.id, jadiProfil(p.data));
  return { ok: true, info: "Data tersimpan." };
}
