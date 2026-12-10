"use server";
import { masuk } from "@/lib/auth";

type HasilAksiMasuk = { error?: string; email?: string; sukses?: boolean };

export async function masukAksi(_: HasilAksiMasuk | undefined, data: FormData): Promise<HasilAksiMasuk> {
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");
  if (!email || !password) return { error: "Isi email dan password", email };
  const h = await masuk(email, password);
  if (!h.ok) return { error: h.error, email };
  return { sukses: true }; // pindah halaman dilakukan FormMasuk, supaya layar memuat hanya muncul saat berhasil
}
