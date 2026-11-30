"use server";
import { redirect } from "next/navigation";
import { masuk } from "@/lib/auth";

export async function masukAksi(_: { error?: string; email?: string } | undefined, data: FormData) {
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");
  if (!email || !password) return { error: "Isi email dan password", email };
  const h = await masuk(email, password);
  if (!h.ok) return { error: h.error, email };
  redirect("/admin/ular");
}
