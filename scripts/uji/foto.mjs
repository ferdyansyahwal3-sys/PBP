// Pemakaian: node scripts/uji/foto.mjs <path> <nama> [lebar]
import { chromium } from "playwright";
const [, , path = "/", nama = "x", lebar] = process.argv;
const out = process.env.OUT ?? "/tmp";
const b = await chromium.launch();
for (const [w, h, tag] of lebar ? [[+lebar, 800, lebar]] : [[375, 812, "hp"], [1280, 800, "d"]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const err = [];
  p.on("console", (m) => ["error", "warning"].includes(m.type()) && err.push(m.type() + ": " + m.text().slice(0, 200)));
  p.on("pageerror", (e) => err.push("pageerror: " + e.message.slice(0, 200)));
  p.on("response", (r) => r.status() >= 400 && err.push(`HTTP ${r.status()} ${r.url().slice(0, 120)}`));
  await p.goto("http://localhost:3100" + path, { waitUntil: "networkidle" });
  await p.waitForTimeout(700);
  const sx = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await p.screenshot({ path: `${out}/${nama}-${tag}.png`, fullPage: true });
  console.log(tag, "scrollX-lebih:", sx, err.length ? err : "tanpa error");
  await ctx.close();
}
await b.close();
