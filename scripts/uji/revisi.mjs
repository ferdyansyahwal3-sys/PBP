import { chromium } from "playwright";
const B = "http://localhost:3100", OUT = process.env.OUT ?? "/tmp";
const b = await chromium.launch();
const ok = (n, v, i = "") => console.log(v ? "LOLOS" : "GAGAL", n, i);
for (const [w, h, tag] of [[375, 700, "hp"], [1280, 800, "d"]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500 });
  const p = await ctx.newPage(); const err = [];
  p.on("console", (m) => m.type() === "error" && err.push(m.text().slice(0, 150)));
  p.on("pageerror", (e) => err.push(e.message.slice(0, 150)));
  await p.goto(B + "/", { waitUntil: "networkidle" });
  // klik kartu → halaman khusus ular (bukan popup)
  await p.click("a.kartu-ular >> nth=0");
  await p.waitForURL("**/ular/**");
  ok(`[${tag}] klik kartu → halaman khusus ular`, (await p.locator("[role=dialog]").count()) === 0 && (await p.locator("h1").count()) === 1);
  const tombol = await p.locator('main a:has-text("Order"), main a:has-text("Booking"), main a:has-text("WA")').allTextContents();
  ok(`[${tag}] 3 tombol Order/Booking/WA`, tombol.length >= 3, tombol.join("|"));
  ok(`[${tag}] tanpa "Ular lain"`, (await p.locator("text=Ular lain").count()) === 0);
  await p.goBack(); await p.waitForURL((u) => u.pathname === "/");
  // filter
  await p.click(w < 500 ? 'button[aria-label^="Filter"]' : 'button:has-text("Filter")');
  await p.waitForSelector('[role=dialog][aria-label=Filter]');
  await p.click('[role=dialog] button:has-text("Jantan")');
  await p.click('[role=dialog] button:has-text("Terapkan")');
  await p.waitForFunction(() => location.search.includes("jk=Jantan"));
  ok(`[${tag}] filter tersimpan di URL & chip aktif`, (await p.locator('button[aria-label="Hapus filter Jantan"]').count()) > 0);
  await p.screenshot({ path: `${OUT}/filter-${tag}.png` });
  await p.click('button:has-text("Filter")>> nth=0').catch(() => {});
  await p.keyboard.press("Escape").catch(() => {});
  ok(`[${tag}] tanpa error console`, err.length === 0, err.join("|"));
  await ctx.close();
}
// nav HP & Cara beli
const m = await b.newContext({ viewport: { width: 375, height: 700 } });
const p = await m.newPage(); await p.goto(B + "/", { waitUntil: "networkidle" });
await p.evaluate(() => window.scrollTo(0, 400)); await p.waitForTimeout(700);
ok("nav mengecil saat gulir ke bawah", (await p.getAttribute(".nav-pbp", "data-kecil")) === "ya");
await p.evaluate(() => window.scrollTo(0, 100)); await p.waitForTimeout(700);
ok("nav membesar saat gulir ke atas", (await p.getAttribute(".nav-pbp", "data-kecil")) === "tidak");
await p.evaluate(() => document.querySelector(".cara-beli-bg").scrollIntoView()); await p.waitForTimeout(400);
const x = await p.evaluate(() => [...document.querySelectorAll(".cara-beli-bg ol li")].map((l) => Math.round(l.getBoundingClientRect().left) + "-" + Math.round(l.getBoundingClientRect().right)));
ok("Cara beli HP: 3 kartu rata kiri-kanan", new Set(x).size === 1, x.join(" "));
await p.screenshot({ path: `${OUT}/hp-nav-cara.png` });
await b.close();
