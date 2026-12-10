import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { adaSupabase } from "../repo/index-mode";
import type { Nota } from "./nota";

/**
 * Pengiriman email. Urutan:
 * 1. GMAIL_APP_PASSWORD terisi → SMTP Gmail atas nama EMAIL_PENGIRIM (cara tanpa domain).
 * 2. RESEND_API_KEY terisi → Resend. Tanpa domain terverifikasi, Resend hanya mau mengirim ke email pemilik akunnya.
 * 3. Mode mock tanpa keduanya → ditulis ke .data/email-keluar/ (tidak benar-benar terkirim).
 * Melempar Error dengan pesan yang aman ditampilkan ke admin.
 */
export async function kirimEmail(ke: string, nota: Nota): Promise<void> {
  const pengirim = process.env.EMAIL_PENGIRIM?.trim();
  const nama = "Presiden Ball Phyton";
  // Alamat pengirim domain tidak punya kotak masuk: balasan pembeli diarahkan ke EMAIL_BALASAN bila diisi.
  const balasan = process.env.EMAIL_BALASAN?.trim() || pengirim;

  if (process.env.GMAIL_APP_PASSWORD) {
    if (!pengirim) throw new Error("EMAIL_PENGIRIM belum diisi");
    const t = nodemailer.createTransport({ service: "gmail", auth: { user: pengirim, pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, "") }, connectionTimeout: 10_000, socketTimeout: 20_000 });
    await t.sendMail({ from: { name: nama, address: pengirim }, to: ke, replyTo: balasan, subject: nota.subjek, html: nota.html, text: nota.teks });
    return;
  }

  if (process.env.RESEND_API_KEY) {
    const bebas = !pengirim || /@(gmail|yahoo|outlook|hotmail)\./i.test(pengirim); // domain umum tidak bisa dipakai sebagai pengirim Resend
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: `${nama} <${bebas ? "onboarding@resend.dev" : pengirim}>`, to: [ke], reply_to: balasan, subject: nota.subjek, html: nota.html, text: nota.teks }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!r.ok) {
      const j = (await r.json().catch(() => ({}))) as { message?: string };
      throw new Error(`Resend menolak (${r.status}): ${j.message ?? "tanpa keterangan"}`);
    }
    return;
  }

  if (adaSupabase) throw new Error("Layanan email belum diatur (isi GMAIL_APP_PASSWORD atau RESEND_API_KEY)");
  const dir = path.join(process.cwd(), ".data", "email-keluar");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, `${Date.now()}.html`), `<!-- ke: ${ke.replace(/--/g, "")} -->\n${nota.html}`);
}
