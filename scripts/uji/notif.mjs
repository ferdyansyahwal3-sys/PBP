// Notifikasi end-to-end (mode mock, butuh Google Chrome + kunci VAPID uji di .env.local).
// Jalankan: npm run build && npx next start -p 3178, lalu: OUT=/tmp node scripts/uji/notif.mjs
import { chromium } from "playwright";
import { readFileSync, readdirSync, rmSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1)]));
const OUT = process.env.OUT ?? tmpdir();
const B = "http://localhost:3178";
const baca = () => JSON.parse(readFileSync(".data/mock-notif.json", "utf8"));
const email = () => { try { return readdirSync(".data/email-keluar").map((f) => readFileSync(`.data/email-keluar/${f}`, "utf8")); } catch { return []; } };
let gagal = 0;
const cek = (nama, ok, info = "") => { if (!ok) gagal++; console.log(ok ? "LOLOS" : "GAGAL", nama, info); };
const tunggu = async (fn, ms = 20000) => { const s = Date.now(); while (Date.now() - s < ms) { try { const v = await fn(); if (v) return v; } catch {} await new Promise((r) => setTimeout(r, 300)); } return false; };

const profil = mkdtempSync(`${tmpdir()}/pbp-notif-`);
const buka = async (nama, w = 375) => {
  const ctx = await chromium.launchPersistentContext(`${profil}/${nama}`, { channel: "chrome", headless: true, viewport: { width: w, height: 812 }, ignoreDefaultArgs: ["--disable-background-networking", "--disable-component-update"] });
  await ctx.grantPermissions(["notifications"], { origin: B });
  // ajakan otomatis (pasang dan notifikasi) dimatikan supaya tidak menutupi tombol yang diuji
  await ctx.addInitScript(() => { const k = String(Date.now()); for (const n of ["pbp_notif_admin_dilihat", "pbp_notif_pembeli_dilihat", "pbp_pasang_admin_dilihat"]) localStorage.setItem(n, k); });
  const p = ctx.pages()[0] ?? (await ctx.newPage());
  const err = [];
  p.on("console", (m) => m.type() === "error" && err.push(m.text().slice(0, 200)));
  p.on("pageerror", (e) => err.push("pageerror " + e.message.slice(0, 200)));
  return { ctx, p, err };
};
const nyalakan = async (p) => {
  const t = p.locator("button:has-text('Nyalakan notifikasi HP'):not([disabled])").first();
  await t.click();
  return tunggu(async () => (await p.locator("text=Notifikasi aktif di perangkat ini").first().isVisible()), 45000);
};

// 1. pembeli daftar, menyalakan notifikasi
const pembeli = await buka("pembeli");
let p = pembeli.p;
await p.goto(B + "/daftar");
await p.fill("input[name=nama]", "Pembeli Uji");
await p.fill("input[name=email]", "pembeli@uji.test");
await p.fill("input[name=password]", "sandi-uji-12345");
await p.locator("form button[type=submit]").first().click();
await p.waitForURL(B + "/", { timeout: 15000 });
// akun baru disambut popup "pasang di layar utama": tandai sudah dilihat supaya tidak menutupi halaman
await pembeli.ctx.clearCookies({ name: "pbp_pasang" });
await p.evaluate(() => localStorage.setItem("pbp_pasang_sudah", "1"));
await p.goto(B + "/akun", { waitUntil: "networkidle" });
cek("kartu Kabar ular baru ada, email aktif bawaan", await p.getByRole("switch", { name: "Email saat ada ular baru" }).isChecked());
const pushPembeli = await nyalakan(p);
cek("pembeli menyalakan notifikasi HP (Chrome asli)", pushPembeli, pushPembeli ? new URL(baca().langganan[0].endpoint).hostname : (await p.locator("#judul-kabar").locator("..").innerText()));
await p.screenshot({ path: `${OUT}/akun-hp.png`, fullPage: true });

const notifDi = (page, judul) => tunggu(async () => page.evaluate(async (j) => (await (await navigator.serviceWorker.getRegistration("/")).getNotifications()).map((n) => `${n.title} | ${n.body}`).find((t) => t.startsWith(j)) ?? null, judul), 40000);

// 2. admin menyalakan notifikasi dan mengirim kabar
const admin = await buka("admin");
const a = admin.p;
await a.goto(B + "/admin/masuk");
await a.fill("input[name=email]", env.MOCK_ADMIN_EMAIL); await a.fill("input[name=password]", env.MOCK_ADMIN_PASSWORD);
await a.click("button:has-text('Masuk')");
await a.waitForURL(B + "/admin", { timeout: 20000 });
await a.goto(B + "/admin/pengaturan?tab=notifikasi", { waitUntil: "networkidle" });
if (!(await a.locator("button:has-text('Nyalakan notifikasi HP')").count())) await a.getByRole("button", { name: /Notifikasi/ }).first().click();
const pushAdmin = await nyalakan(a);
cek("admin menyalakan notifikasi HP", pushAdmin);
await a.screenshot({ path: `${OUT}/admin-notif-hp.png` });

await a.goto(B + "/admin/ular", { waitUntil: "networkidle" });
const ulang = baca().langganan.map((l) => l.jenis).sort().join(",");
cek("dua perangkat tercatat (admin + pembeli)", ulang === "admin,pembeli", ulang);
const tombol = a.getByRole("button", { name: "Kabari customer" });
cek("kartu Kabari customer tampil", await tombol.isVisible());
await tombol.click();
const centang = a.locator("ul input[type=checkbox]");
const n = await centang.count();
for (let i = 2; i < n; i++) await centang.nth(i).uncheck(); // cukup 2 ular
await a.screenshot({ path: `${OUT}/admin-kabari-hp.png` });
await a.getByRole("button", { name: "Kirim 2 ular" }).click();
cek("email kabar terkirim (mock)", await tunggu(() => email().some((e) => e.includes("pembeli@uji.test") && e.includes("2 ular baru"))));
cek("antrean tercatat terkirim", await tunggu(() => baca().antrean.every((x) => x.status === "terkirim") && baca().antrean.length === 1));
cek("2 ular tercatat sudah dikabarkan", baca().dikabari.length === 2);
await a.reload({ waitUntil: "networkidle" });
cek("sisa ular yang belum dikabarkan berkurang 2", (await a.locator("text=belum dikabarkan").innerText()).startsWith(String(n - 2)));

const kabarHp = await notifDi(p, "2 ular baru");
cek("notifikasi ular baru SAMPAI di browser pembeli (lewat FCM)", kabarHp, kabarHp || "");

// 2b. pembeli memesan: admin dapat notifikasi HP
{ // data mock baru belum punya tarif ongkir
  const f = ".data/mock-pengaturan.json", x = JSON.parse(readFileSync(f, "utf8"));
  x.tarif = [{ jenis: "pulau", kunci: "jawa", tarif_per_kg: 30000 }];
  writeFileSync(f, JSON.stringify(x));
}
await p.goto(B + "/katalog", { waitUntil: "networkidle" });
const slug = JSON.parse(readFileSync(".data/mock-ular.json", "utf8")).snakes.find((u) => u.tampil && u.status_dasar === "tersedia").slug;
await p.goto(`${B}/order/${slug}`, { waitUntil: "networkidle" });
await p.getByLabel("Nama lengkap").fill("Pembeli Uji");
await p.getByLabel("Email", { exact: false }).first().fill("pembeli@uji.test");
await p.getByLabel("Nomor HP (WhatsApp)").fill("081234567890");
await p.getByLabel("Wilayah pengiriman").selectOption({ label: "Jawa Barat" });
await p.locator("option", { hasText: "Kota Bandung" }).first().waitFor({ state: "attached" });
await p.getByLabel("Kota/kabupaten").selectOption({ label: "Kota Bandung" });
const kel = p.getByLabel("Kelurahan/desa"); await kel.locator("option").nth(1).waitFor({ state: "attached" });
await kel.selectOption({ index: 2 });
await p.getByLabel("Jalan, nomor rumah, patokan").fill("Jl. Uji Notif No. 1");
await p.getByLabel("RT", { exact: true }).fill("01"); await p.getByLabel("RW", { exact: true }).fill("02");
await p.getByLabel("Kode pos").fill("40111");
await p.locator("#form-pesan input[type=checkbox], input[type=checkbox]").first().check();
await Promise.all([p.waitForURL("**/pesanan/**", { timeout: 20000 }), p.click("#form-pesan button[type=submit]")]);
const orderHp = await notifDi(a, "Pesanan baru");
cek("notifikasi pesanan baru SAMPAI di browser admin (lewat FCM)", orderHp, orderHp || "");
cek("email admin tetap terkirim (mock)", await tunggu(() => email().some((e) => /pesanan baru/i.test(e) && !e.includes("ke: pembeli@uji.test"))));

// 3. berhenti lewat link di email
const isi = email().find((e) => e.includes("2 ular baru"));
const link = isi.match(/href="([^"]*\/berhenti\?[^"]*)"/)[1].replaceAll("&amp;", "&");
await p.goto(link.replace(/&t=.*/, "&t=palsu"));
cek("link berhenti dengan tanda palsu ditolak", (await p.textContent("h1")).includes("Link tidak berlaku"));
await p.goto(link);
cek("membuka link saja belum mematikan", baca().mati.length === 0);
await p.click("button:has-text('Ya, berhenti')");
cek("setelah konfirmasi, email dimatikan", await tunggu(() => baca().mati.length === 1));
await p.goto(B + "/akun", { waitUntil: "networkidle" });
cek("saklar di Akun ikut mati", !(await p.getByRole("switch", { name: "Email saat ada ular baru" }).isChecked()));

console.log("galat konsol pembeli:", pembeli.err, "admin:", admin.err);
await pembeli.ctx.close(); await admin.ctx.close();
rmSync(profil, { recursive: true, force: true });
process.exit(gagal ? 1 : 0);
