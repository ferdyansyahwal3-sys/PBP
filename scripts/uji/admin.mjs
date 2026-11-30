// Alur admin end-to-end: login → tambah ular + upload foto → muncul di katalog/detail → sembunyikan → hilang.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1)]));
const OUT = process.env.OUT ?? "/tmp";
const B = "http://localhost:3100";
const foto = process.argv[2];
const b = await chromium.launch();
const hasil = [];
const cek = (nama, ok, info = "") => { hasil.push(ok); console.log(ok ? "LOLOS" : "GAGAL", nama, info); };
for (const [w, h, tag] of [[375, 812, "hp"], [1280, 800, "d"]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  const err = [];
  p.on("console", (m) => m.type() === "error" && err.push(m.text().slice(0, 160)));
  p.on("pageerror", (e) => err.push("pageerror " + e.message.slice(0, 160)));
  p.on("response", (r) => r.status() >= 400 && !/disembunyikan|masuk/.test(r.url()) && err.push(`HTTP ${r.status()} ${r.url().slice(0, 100)}`));
  const nama = `Uji ${tag} ${Date.now() % 100000}`;

  // 1. admin tertutup tanpa login
  await p.goto(B + "/admin/ular");
  cek(`[${tag}] /admin/ular tanpa login → /admin/masuk`, p.url().endsWith("/admin/masuk"));
  // salah login
  await p.fill('input[name=email]', env.MOCK_ADMIN_EMAIL); await p.fill('input[name=password]', "salah-salah");
  await p.click("button:has-text('Masuk')"); await p.waitForSelector("form [role=alert]");
  cek(`[${tag}] login salah → pesan umum`, (await p.textContent("form [role=alert]")).includes("Email atau password salah"));
  await p.fill("input[name=email]", env.MOCK_ADMIN_EMAIL); await p.fill("input[name=password]", env.MOCK_ADMIN_PASSWORD);
  await Promise.all([p.waitForURL("**/admin/ular"), p.click("button:has-text('Masuk')")]);
  await p.screenshot({ path: `${OUT}/admin-daftar-${tag}.png`, fullPage: true });

  // 2. tambah ular dengan foto
  await p.goto(B + "/admin/ular/baru");
  await p.fill("[name=nama]", nama);
  await p.fill("[name=morph]", "Pastel Uji");
  await p.selectOption("[name=jenis_kelamin]", "Betina");
  await p.fill("[name=berat_gram]", "540");
  await p.fill("[name=harga]", "1850000");
  await p.setInputFiles("#berkas", foto);
  await p.waitForSelector("span:text-is(\"Cover\")", { timeout: 15000 });
  await p.screenshot({ path: `${OUT}/admin-form-${tag}.png`, fullPage: true });
  await p.click("button:has-text('Simpan'):not(:has-text('tambah'))");
  await p.waitForURL("**/admin/ular", { timeout: 15000 });
  cek(`[${tag}] ular tersimpan, kembali ke daftar`, (await p.textContent("body")).includes(nama));

  // 3. tampil di katalog + detail (pengunjung anonim = konteks baru)
  const anon = await b.newContext({ viewport: { width: w, height: h } });
  const a = await anon.newPage();
  await a.goto(B + "/katalog?q=" + encodeURIComponent(nama), { waitUntil: "networkidle" });
  cek(`[${tag}] tampil di katalog`, (await a.textContent("main")).includes(nama));
  const slug = nama.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  await a.goto(B + "/ular/" + slug, { waitUntil: "networkidle" });
  const t = await a.textContent("main");
  cek(`[${tag}] detail benar`, t.includes(nama) && t.includes("Rp1.850.000") && t.includes("540 g") && t.includes("Betina"));
  const imgOk = await a.evaluate(() => [...document.querySelectorAll("main img")].every((i) => i.complete && i.naturalWidth > 0));
  cek(`[${tag}] foto upload termuat`, imgOk);
  await a.screenshot({ path: `${OUT}/uji-detail-${tag}.png`, fullPage: true });

  // 4. sembunyikan → hilang dari katalog & detail 404
  await p.click(`[aria-label="Tampilkan ${nama} di katalog"]`);
  await p.waitForSelector("text=disembunyikan dari katalog");
  await a.goto(B + "/katalog?q=" + encodeURIComponent(nama), { waitUntil: "networkidle" });
  cek(`[${tag}] disembunyikan → tidak di katalog`, !(await a.textContent("main")).includes(nama));
  const r = await a.goto(B + "/ular/" + slug);
  cek(`[${tag}] disembunyikan → detail 404`, r.status() === 404);

  // 5. hapus (bersih-bersih)
  await p.click(`[aria-label="Hapus ${nama}"]`); await p.click("button:has-text('Hapus'):not([aria-label])");
  await p.waitForSelector(`text=${nama} dihapus`);
  cek(`[${tag}] hapus lewat konfirmasi`, true);
  cek(`[${tag}] tanpa error console/network`, err.length === 0, err.join(" | "));
  await ctx.close(); await anon.close();
}
await b.close();
console.log(hasil.every(Boolean) ? "SEMUA LOLOS" : "ADA YANG GAGAL");
