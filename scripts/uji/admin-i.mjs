// Uji browser kelompok I (Dashboard + Pengaturan + menu Lainnya), mode mock. Butuh server di BASE dan akun admin mock di env.
// Jalankan: node --env-file=.env.local scripts/uji/admin-i.mjs   (BASE=http://localhost:3114, OUT=folder tangkapan layar)
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const BASE = process.env.BASE ?? "http://localhost:3114", OUT = process.env.OUT ?? "/tmp/admin-i";
mkdirSync(OUT, { recursive: true });
let gagal = 0;
const cek = (nama, ok, info = "") => { console.log(ok ? "OK  " : "GAGAL", nama, info); if (!ok) gagal++; };
const b = await chromium.launch({ channel: "chrome" });
for (const [nm, w, h] of [["hp", 375, 760], ["desk", 1280, 860]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const err = [];
  p.on("console", (m) => m.type() === "error" && err.push(m.text().startsWith("Failed to load resource") ? "" : m.text()));
  p.on("response", (r) => { if (r.status() === 404 && !r.url().includes("/api/admin/bukti")) err.push("404 " + r.url()); });
  p.on("pageerror", (e) => err.push(String(e)));
  await p.goto(`${BASE}/admin/masuk`);
  await p.fill('input[name=email]', process.env.MOCK_ADMIN_EMAIL);
  await p.fill('input[name=password]', process.env.MOCK_ADMIN_PASSWORD);
  await p.getByRole("button", { name: /^Masuk/ }).click(); await p.waitForURL(/\/admin\/ular/, { waitUntil: "commit" });
  await p.goto(`${BASE}/admin`); await p.waitForLoadState("networkidle");
  cek(`${nm} dashboard judul`, await p.getByRole("heading", { name: "Dashboard", exact: true }).isVisible());
  cek(`${nm} 4 kartu angka`, (await p.locator('section[aria-label="Angka utama"] a').count()) === 4);
  const sw = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  cek(`${nm} tanpa scroll horizontal`, sw <= 0, `selisih ${sw}`);
  await p.screenshot({ path: `${OUT}/${nm}-dashboard.png`, fullPage: true });
  await p.goto(`${BASE}/admin/pengaturan`); await p.waitForLoadState("networkidle");
  for (const [id, label] of [["booking", "Booking & PO"], ["penahanan", "Penahanan"], ["tampilan", "Tampilan"], ["kontak", "Kontak"]]) {
    await p.getByRole("button", { name: label, exact: true }).click();
    await p.screenshot({ path: `${OUT}/${nm}-pengaturan-${id}.png`, fullPage: true });
  }
  if (nm === "hp") {
    await p.goto(`${BASE}/admin`); await p.waitForLoadState("networkidle");
    await p.getByRole("button", { name: "Lainnya" }).click();
    cek("hp sheet Lainnya memuat Pengaturan", await p.getByRole("dialog").getByText("Pengaturan").isVisible());
    await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/hp-lainnya.png` });
  }
  if (nm === "desk") {
    const buka = async (label) => { await p.goto(`${BASE}/admin/pengaturan`); await p.waitForLoadState("networkidle"); await p.getByRole("button", { name: label, exact: true }).click(); };
    const toast = async () => (await p.locator('[role=status]').innerText()).trim();
    await buka("Booking & PO");
    await p.getByRole("button", { name: "30%", exact: true }).click();
    await p.getByRole("button", { name: "Simpan", exact: true }).click(); await p.waitForTimeout(700);
    cek("simpan Booking & PO", (await toast()).includes("Tersimpan"));
    await buka("Booking & PO");
    cek("opsi 30% tersimpan mati", (await p.getByRole("button", { name: "30%", exact: true }).getAttribute("aria-pressed")) === "false");
    await p.getByRole("button", { name: "30%", exact: true }).click();
    await p.locator("label", { hasText: "Masa booking maksimal" }).locator("input").fill("3");
    await p.getByRole("button", { name: "Simpan", exact: true }).click(); await p.waitForTimeout(700);
    cek("validasi masa booking < 7 hari ditolak", (await toast()).includes("Minimal 7 hari"));
    await p.locator("label", { hasText: "Masa booking maksimal" }).locator("input").fill("35");
    await p.getByRole("button", { name: "Simpan", exact: true }).click(); await p.waitForTimeout(700);
    await buka("Penahanan");
    await p.locator("label", { hasText: "Lama tahan" }).locator("input").fill("12");
    await p.getByRole("button", { name: "Simpan", exact: true }).click(); await p.waitForTimeout(700);
    await buka("Penahanan");
    cek("jam tahan tersimpan 12", (await p.locator("label", { hasText: "Lama tahan" }).locator("input").inputValue()) === "12");
    await p.locator("label", { hasText: "Lama tahan" }).locator("input").fill("24");
    await p.getByRole("button", { name: "Simpan", exact: true }).click(); await p.waitForTimeout(700);
    await buka("Tampilan");
    await p.getByRole("radio", { name: /Konsep 4/ }).click();
    await p.getByRole("button", { name: "Simpan tema" }).click(); await p.waitForTimeout(700);
    await p.goto(`${BASE}/`);
    cek("tema Konsep 4 langsung berlaku di toko", (await p.locator("html").getAttribute("data-tema")) === "konsep4");
    await buka("Tampilan");
    await p.getByRole("radio", { name: /Konsep 3/ }).click();
    await p.getByRole("button", { name: "Simpan tema" }).click(); await p.waitForTimeout(700);
    await p.goto(`${BASE}/`);
    cek("tema kembali Konsep 3", (await p.locator("html").getAttribute("data-tema")) === "konsep3");
    await p.goto(`${BASE}/admin`); await p.waitForLoadState("networkidle");
    if (process.env.ACC) {
      await p.getByRole("button", { name: "Acc", exact: true }).first().click(); await p.waitForTimeout(900);
      cek("acc dari dashboard menghilangkan bukti", (await p.getByText("Bukti menunggu konfirmasi").count()) === 0);
      await p.screenshot({ path: `${OUT}/desk-dashboard-setelah-acc.png`, fullPage: true });
    }
  }
  err.splice(0, err.length, ...err.filter(Boolean));
  cek(`${nm} tanpa error console`, err.length === 0, err.slice(0, 3).join(" | "));
  await ctx.close();
}
await b.close();
process.exit(gagal ? 1 : 0);
