// Kirim satu nota CONTOH lewat Gmail untuk memastikan App Password jalan.
// node --env-file=.env.local scripts/uji/kirim-email.mjs tujuan@contoh.com
import nodemailer from "nodemailer";
import { buatNota } from "../../lib/email/nota.ts";

const ke = process.argv[2];
const { EMAIL_PENGIRIM: user, GMAIL_APP_PASSWORD: pass } = process.env;
if (!ke || !user || !pass) {
  console.log("Butuh alamat tujuan, EMAIL_PENGIRIM, dan GMAIL_APP_PASSWORD");
  process.exit(1);
}
const nota = buatNota({
  order: { kode: "PBP-CONTOH", tipe: "order", nama: "Pembeli Contoh", dibuat_pada: new Date().toISOString(), alamat: "Alamat contoh", kota: "Bandung", wilayah_kunci: "Jawa Barat", kode_pos: "40111" },
  biaya: { harga: 1000000, ongkir: 30000, biayaMakan: null, total: 1030000, dibayar: 1030000, sisa: 0 },
  payments: [{ status: "acc", jenis: "penuh", nominal: 1030000, dibuat_pada: new Date().toISOString() }],
  tambahan: [], ular: { nama: "Ular Contoh" }, label: "Lunas",
}, "");
const t = nodemailer.createTransport({ service: "gmail", auth: { user, pass: pass.replace(/\s/g, "") } });
const h = await t.sendMail({ from: { name: "Presiden Ball Python", address: user }, to: ke, subject: `[UJI] ${nota.subjek}`, html: nota.html, text: nota.teks });
console.log("Terkirim:", h.response);
