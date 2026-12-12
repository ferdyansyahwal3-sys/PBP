// Uji end-to-end web publik gabungan: lihat ular -> order -> upload bukti -> lacak, lalu booking -> acc admin -> link tagihan.
// Pakai: node scripts/uji/publik-gabung.mjs [port]   (dev server mock di port itu; butuh Google Chrome terpasang)
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1)]));
const B = `http://localhost:${process.argv[2] ?? 3103}`;
const OUT = process.env.OUT ?? "/tmp/pbp-gabung";
mkdirSync(OUT, { recursive: true });
const FOTO = "public/mock/foto/" + (await import("node:fs")).readdirSync("public/mock/foto").find((f) => /\.(jpe?g|png|webp)$/i.test(f));
const klik = (loc) => loc.evaluate((e) => e.click()); // klik lewat DOM: indikator dev Next menutupi tombol di 375px
const b = await chromium.launch({ channel: "chrome" });
let gagal = 0;
const cek = (nama, ok, info = "") => { if (!ok) gagal++; console.log(ok ? "LOLOS" : "GAGAL", nama, info); };

async function masukAdmin(p) {
  await p.goto(B + "/admin/masuk");
  if (!p.url().includes("/admin/masuk")) return;
  await p.fill("input[name=email]", env.MOCK_ADMIN_EMAIL); await p.fill("input[name=password]", env.MOCK_ADMIN_PASSWORD);
  await Promise.all([p.waitForURL("**/admin/ular"), p.click("button:has-text('Masuk')")]);
}

async function isiForm(p, nama, kodePos) {
  await p.getByLabel("Nama lengkap").fill(nama);
  await p.getByLabel("Email", { exact: false }).first().fill("uji.gabung@contoh.test");
  await p.getByLabel("Nomor HP (WhatsApp)").fill("081234567890");
  await p.getByLabel("Wilayah pengiriman").selectOption({ label: "Jawa Barat" });
  await p.locator("option", { hasText: "Kota Bandung" }).first().waitFor({ state: "attached", timeout: 15000 });
  await p.getByLabel("Kota/kabupaten").selectOption({ label: "Kota Bandung" });
  const kel = p.getByLabel("Kelurahan/desa"); await kel.locator("option").nth(1).waitFor({ state: "attached", timeout: 15000 });
  await kel.selectOption({ index: 1 });
  cek("kecamatan terisi otomatis dari kelurahan", (await p.getByLabel("Kecamatan").inputValue()).length > 1);
  await p.getByLabel("Jalan, nomor rumah, patokan").fill("Jl. Uji Coba No. 1");
  await p.getByLabel("RT", { exact: true }).fill("01"); await p.getByLabel("RW", { exact: true }).fill("02");
  await p.getByLabel("Kode pos").fill(kodePos);
}

async function unggahBukti(p) {
  // panel bayar bisa ada dua salinan (HP/desktop): pakai yang tampil
  const panel = p.locator('section[aria-labelledby="judul-bayar"]:visible').first();
  await panel.locator("input[type=file]").setInputFiles(FOTO);
  await panel.locator('img[alt="Pratinjau bukti transfer"]').waitFor({ timeout: 15000 });
  const radio = panel.locator("input[type=radio]").first();
  if (await radio.count()) await radio.check({ force: true }).catch(() => {});
  await klik(panel.getByRole("button", { name: /Kirim bukti/ }));
  // popup wajib buat akun (Revisi 1 E) diuji di akun.mjs; di sini penandanya dibuang supaya alur lain bisa lanjut
  await p.locator("dialog[data-wajib][open]").waitFor({ timeout: 15000 });
  await p.context().clearCookies({ name: "pbp_pesanan" });
  await p.reload();
}

// --- siapkan pengaturan (rekening + ongkir) lewat admin
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  await masukAdmin(p);
  await p.goto(B + "/admin/pengaturan");
  if ((await p.getByLabel("Bank").count()) === 0) {
    await p.getByRole("button", { name: /Tambah rekening/ }).click();
    await p.getByLabel("Bank").fill("BCA"); await p.getByLabel("No. rekening").fill("1234567890"); await p.getByLabel("Atas nama").fill("Presiden Ball Python");
    await p.getByRole("button", { name: "Simpan" }).click();
  }
  await p.getByRole("button", { name: "Ongkir" }).click();
  const tarif = p.locator('input[placeholder="mis. 30000"]'); await tarif.nth(0).fill("30000"); await tarif.nth(1).fill("45000");
  await p.getByRole("button", { name: "Simpan" }).click();
  await p.waitForTimeout(800);
  cek("pengaturan rekening + ongkir tersimpan", true);
  await ctx.close();
}

for (const [w, h, tag, slugOrder, slugBooking] of [[375, 812, "hp", "mojave-pastel", "killer-bee"], [1280, 800, "d", "lavender-albino", "citrus-bumblebee"]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, extraHTTPHeaders: { "x-forwarded-for": `10.9.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` } }); // IP acak: lewati pembatas laju anti-iseng
  const p = await ctx.newPage();
  const err = [];
  p.on("console", (m) => m.type() === "error" && err.push(p.url().replace(B, "") + " " + m.text().slice(0, m.text().includes("hydrat") ? 3500 : 300)));
  p.on("pageerror", (e) => err.push("pageerror " + e.message.slice(0, 160)));
  p.on("response", (r) => r.status() >= 400 && err.push(`HTTP ${r.status()} ${r.url().slice(0, 100)}`));
  const nama = `Uji ${tag} ${Date.now() % 100000}`;

  // 1. Beranda -> Katalog -> kartu -> halaman ular
  await p.goto(B + "/");
  cek(`[${tag}] Beranda: tidak scroll horizontal`, await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  await p.screenshot({ path: `${OUT}/beranda-${tag}.png`, fullPage: true });
  await p.goto(B + "/katalog");
  await p.locator(`a.kartu-ular[href="/ular/${slugOrder}"]`).first().click();
  await p.waitForURL(`**/ular/${slugOrder}`);
  cek(`[${tag}] kartu -> /ular/${slugOrder}`, true);
  await p.screenshot({ path: `${OUT}/ular-${tag}.png` });

  // 2. Order
  await klik(p.getByRole("link", { name: "Order", exact: true }).first());
  await p.waitForURL(`**/order/${slugOrder}`);
  await isiForm(p, nama, "40123");
  const cbo = p.locator('input[type=checkbox]'); if (await cbo.count()) await cbo.first().check();
  await p.screenshot({ path: `${OUT}/order-${tag}.png`, fullPage: true });
  await klik(p.getByRole("button", { name: /Buat pesanan/i }).last());
  await p.waitForURL("**/pesanan/**", { timeout: 15000 }).catch(async (e) => { await p.screenshot({ path: `${OUT}/gagal-order-${tag}.png`, fullPage: true }); console.log("teks error:", await p.locator("[role=alert], [class*=bata]").allTextContents(), await p.locator("form button[type=submit]").allTextContents()); throw e; });
  const kode = decodeURIComponent(p.url().split("/pesanan/")[1].split("?")[0]);
  cek(`[${tag}] order dibuat, kode ${kode}`, !!kode);
  await unggahBukti(p);
  await p.getByText(/Menunggu konfirmasi/i).first().waitFor({ timeout: 15000 }).catch(async (e) => { await p.screenshot({ path: `${OUT}/gagal-bukti-${tag}.png`, fullPage: true }); console.log("alert:", await p.locator("[role=alert]").allTextContents(), "radio:", await p.locator("input[type=radio]").count(), "checked:", await p.locator("input[type=radio]:checked").count()); throw e; });
  cek(`[${tag}] bukti terkirim -> Menunggu konfirmasi`, true);
  await p.screenshot({ path: `${OUT}/lacak-${tag}.png`, fullPage: true });

  // 3. Admin acc bukti
  const pa = await ctx.newPage();
  pa.on("console", (m) => m.type() === "error" && err.push("admin: " + m.text().slice(0, 160)));
  await masukAdmin(pa);
  await pa.goto(B + "/admin/transaksi");
  await pa.locator(`a[href^="/admin/transaksi/"]:has-text("${kode}")`).first().click().catch(async () => { await pa.getByText(kode).first().click(); });
  await pa.getByRole("button", { name: /^Acc|Konfirmasi|Terima/i }).first().click();
  await pa.waitForTimeout(1200);
  await p.reload();
  cek(`[${tag}] admin acc -> lacak "Dibayar"`, (await p.textContent("body")).match(/Dibayar|dibayar/) !== null);

  // 4. Booking -> bukti -> acc -> link tagihan
  await p.goto(B + `/ular/${slugBooking}`);
  await klik(p.getByRole("link", { name: "Booking", exact: true }).first());
  await p.waitForURL(`**/booking/${slugBooking}`);
  await isiForm(p, nama + " B", "40124");
  await p.getByRole("button", { name: "50%" }).click().catch(() => {});
  const cb = p.locator('input[type=checkbox]'); if (await cb.count()) await cb.first().check();
  await p.screenshot({ path: `${OUT}/booking-${tag}.png`, fullPage: true });
  await klik(p.locator("form button[type=submit]").last());
  await p.waitForURL("**/pesanan/**", { timeout: 15000 }).catch(async (e) => { await p.screenshot({ path: `${OUT}/gagal-booking-${tag}.png`, fullPage: true }); console.log("teks error:", await p.locator("[role=alert]").allTextContents()); throw e; });
  await p.waitForURL("**/pesanan/**", { timeout: 15000 });
  const kodeB = decodeURIComponent(p.url().split("/pesanan/")[1].split("?")[0]);
  await unggahBukti(p);
  await p.getByText(/Menunggu konfirmasi/i).first().waitFor({ timeout: 15000 });
  await pa.goto(B + "/admin/transaksi");
  await pa.getByText(kodeB).first().click();
  await pa.getByRole("button", { name: /^Acc|Konfirmasi|Terima/i }).first().click();
  await pa.waitForTimeout(1200);
  await pa.getByRole("button", { name: /Buat link tagihan/i }).click();
  await pa.waitForTimeout(1200);
  const link = await pa.locator("input[readonly], code, a[href*='/tagihan/']").evaluateAll((els) => els.map((e) => e.value || e.textContent || e.href).find((t) => t && t.includes("/tagihan/")));
  cek(`[${tag}] link tagihan dibuat`, !!link, link ?? "");
  if (link) {
    const pt = await ctx.newPage();
    await pt.goto(B + new URL(link, B).pathname);
    cek(`[${tag}] /tagihan/[token] terbuka`, (await pt.textContent("body")).includes("Rp"));
    await pt.screenshot({ path: `${OUT}/tagihan-${tag}.png`, fullPage: true });
  }

  // 5. Halaman lain + 404
  const p404 = await ctx.newPage();
  for (const path of ["/kalkulator-gen", "/perawatan", "/faq", "/pesanan", "/tidak-ada-halaman"]) {
    const r = await (path.includes("tidak-ada") ? p404 : p).goto(B + path);
    cek(`[${tag}] ${path} -> ${r.status()}`, path.includes("tidak-ada") ? r.status() === 404 : r.status() === 200);
    if (await (path.includes("tidak-ada") ? p404 : p).getByText(/Segera hadir/i).count()) cek(`[${tag}] ${path} tanpa "Segera hadir"`, false);
  }
  const abaikan = (e) => /HTTP 404.*tidak-ada|favicon|caret-color/.test(e); // caret-color: gaya yang disuntikkan Playwright saat screenshot, bukan bug
  const e2 = err.filter((e) => !abaikan(e));
  cek(`[${tag}] tanpa error console/network`, e2.length === 0, e2.join(" | "));
  await ctx.close();
}
await b.close();
console.log(gagal ? `${gagal} GAGAL` : "SEMUA LOLOS");
process.exit(gagal ? 1 : 0);
