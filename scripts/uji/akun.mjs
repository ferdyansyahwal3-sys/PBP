// Uji end-to-end akun pembeli (T4, S6, M6) di mode tiruan.
// Pakai: node scripts/uji/akun.mjs [port]   (server mock di port itu; butuh Google Chrome terpasang; menulis ke .data)
import { chromium } from "playwright";
import { readFileSync, readdirSync, mkdirSync } from "node:fs";
const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1)]));
const B = `http://localhost:${process.argv[2] ?? 3112}`;
const OUT = process.env.OUT ?? "/tmp/pbp-akun";
mkdirSync(OUT, { recursive: true });
const FOTO = "public/mock/foto/" + readdirSync("public/mock/foto").find((f) => /\.(jpe?g|png|webp)$/i.test(f));
const SANDI = "uji-" + Math.random().toString(36).slice(2, 12);
const CAP = Date.now().toString(36);
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const b = await chromium.launch({ channel: "chrome" });
let gagal = 0, ip = Math.floor(Math.random() * 200);
const galatKonsol = [];
const cek = (nama, ok, info = "") => { if (!ok) gagal++; console.log(ok ? "LOLOS" : "GAGAL", nama, info); };

async function baru(lebar, opsi = {}) {
  const c = await b.newContext({ viewport: { width: lebar, height: lebar < 600 ? 812 : 900 }, extraHTTPHeaders: { "x-forwarded-for": `10.9.${ip++}.${lebar % 250}` }, ...opsi });
  const p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.on("pageerror", (e) => galatKonsol.push(e.message));
  p.on("console", (m) => { if (m.type() === "error") galatKonsol.push(`${p.url()} ${m.text()}`); });
  return { c, p };
}
const wajib = (p) => p.locator("dialog[data-wajib][open]");
const pasang = (p) => p.locator("dialog[aria-labelledby=judul-pasang][open]");

async function slugReady(p) {
  await p.goto(B + "/katalog?status=ready");
  const hrefs = await p.locator('a[href^="/ular/"]').evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute("href")))]);
  for (const h of hrefs) {
    const slug = h.split("/").pop();
    await p.goto(`${B}/order/${slug}`);
    if (await p.locator("#form-pesan").count()) return slug;
  }
  throw new Error("tidak ada ular ready tersisa (hapus .data lalu ulangi)");
}

async function pesan(p, nama) {
  await slugReady(p);
  const surel = `isi.${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}@contoh.test`;
  await p.getByLabel("Nama lengkap").fill(nama);
  await p.getByLabel("Email", { exact: false }).first().fill(surel);
  await p.getByLabel("Nomor HP (WhatsApp)").fill("08" + String(Math.floor(1e9 + Math.random() * 8e9)));
  await p.getByLabel("Wilayah pengiriman").selectOption({ label: "Jawa Barat" });
  await p.locator("option", { hasText: "Kota Bandung" }).first().waitFor({ state: "attached" });
  await p.getByLabel("Kota/kabupaten").selectOption({ label: "Kota Bandung" });
  const kel = p.getByLabel("Kelurahan/desa"); await kel.locator("option").nth(1).waitFor({ state: "attached" });
  await kel.selectOption({ index: 2 });
  const isi = { surel, kelurahan: await kel.inputValue(), kecamatan: await p.getByLabel("Kecamatan").inputValue() };
  await p.getByLabel("Jalan, nomor rumah, patokan").fill("Jl. Uji Akun No. 7");
  await p.getByLabel("RT", { exact: true }).fill("03"); await p.getByLabel("RW", { exact: true }).fill("04");
  await p.getByLabel("Kode pos").fill("40111");
  await p.locator("input[type=checkbox]").check();
  await Promise.all([p.waitForURL("**/pesanan/**"), p.click("#form-pesan button[type=submit]")]);
  return { ...isi, kode: new URL(p.url()).pathname.split("/").pop() };
}

async function bayar(p) {
  const panel = p.locator('section[aria-labelledby="judul-bayar"]:visible').first();
  const rek = panel.locator("input[type=radio]");
  if (await rek.count()) await rek.first().check(); // ada rekening
  await panel.locator("input[type=file]").setInputFiles(FOTO);
  await panel.locator('img[alt="Pratinjau bukti transfer"]').waitFor();
  await panel.locator("button", { hasText: "Kirim bukti" }).click();
}

// rekening tujuan harus ada supaya panel bayar bisa dipakai
{
  const { c, p } = await baru(1280);
  await p.goto(B + "/admin/masuk");
  await p.fill("input[name=email]", env.MOCK_ADMIN_EMAIL); await p.fill("input[name=password]", env.MOCK_ADMIN_PASSWORD);
  await Promise.all([p.waitForURL("**/admin/ular"), p.click("button:has-text('Masuk')")]);
  cek("admin tiruan masih bisa masuk", p.url().endsWith("/admin/ular"));
  await p.goto(B + "/admin/pengaturan");
  if ((await p.getByLabel("Bank").count()) === 0) {
    await p.getByRole("button", { name: /Tambah rekening/ }).click();
    await p.getByLabel("Bank").fill("BCA"); await p.getByLabel("No. rekening").fill("1234567890"); await p.getByLabel("Atas nama").fill("Presiden Ball Phyton");
    await p.getByRole("button", { name: "Simpan" }).click(); await p.waitForTimeout(600);
  }
  await p.getByRole("button", { name: "Ongkir" }).click();
  const tarif = p.locator('input[placeholder="mis. 30000"]'); await tarif.nth(0).fill("30000"); await tarif.nth(1).fill("45000");
  await p.getByRole("button", { name: "Simpan" }).click(); await p.waitForTimeout(800);
  await c.close();
}

for (const lebar of [375, 1280]) {
  console.log(`--- lebar ${lebar}`);
  const email = `pembeli.${lebar}.${CAP}@contoh.test`;
  const { c, p } = await baru(lebar, lebar < 600 ? { userAgent: IPHONE, hasTouch: true } : {});
  const o = await pesan(p, "Budi Uji");
  cek("sebelum bayar tidak ada popup", (await wajib(p).count()) === 0);
  await bayar(p);
  await wajib(p).waitFor();
  cek("setelah bayar popup wajib muncul", true);
  await p.screenshot({ path: `${OUT}/${lebar}-wajib.png` });
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); await p.mouse.click(5, 5); await p.waitForTimeout(400);
  cek("Esc dan klik latar tidak menutup", (await wajib(p).count()) === 1);
  for (const jalur of ["/", "/katalog", "/akun"]) {
    await p.goto(B + jalur); await wajib(p).waitFor();
    cek(`pindah ke ${jalur} tidak melewati popup`, true);
  }
  {
    const lain = await baru(lebar);
    await lain.p.goto(`${B}/pesanan/${o.kode}`); await lain.p.waitForTimeout(600);
    cek("browser lain dengan link lacak tidak dipaksa daftar", (await wajib(lain.p).count()) === 0);
    await lain.c.close();
  }
  await p.goto(`${B}/pesanan/${o.kode}`); await wajib(p).waitFor();
  const d = wajib(p);
  cek("nama terisi dari pesanan", (await d.locator("input[name=nama]").inputValue()) === "Budi Uji");
  cek("email terisi dari pesanan", (await d.locator("input[name=email]").inputValue()) === o.surel);
  cek("tanpa kotak kode pesanan, ada hiasan", (await d.getByText("Kode pesanan").count()) === 0 && (await d.locator("svg.absolute").count()) === 4);
  cek("tombol Google tersedia", (await d.getByRole("button", { name: "Daftar dengan Google" }).count()) === 1);
  cek("popup hanya buat akun, tanpa pilihan masuk", (await d.getByText("Sudah punya akun").count()) === 0 && (await d.getByRole("button", { name: "Masuk", exact: true }).count()) === 0);
  await d.locator("input[name=email]").fill(email);
  await d.locator("input[name=password]").fill(SANDI);
  await d.getByRole("button", { name: "Buat akun" }).click();
  await pasang(p).waitFor();
  cek("akun jadi → Beranda + panduan pasang", new URL(p.url()).pathname === "/" && (await wajib(p).count()) === 0);
  const teks = await pasang(p).innerText();
  cek("panduan sesuai perangkat", lebar < 600 ? teks.includes("Buka web ini di Safari.") && teks.includes("Tambah ke Layar Utama") : teks.includes("Instal"), "");
  await p.screenshot({ path: `${OUT}/${lebar}-pasang.png` });
  await pasang(p).getByRole("button", { name: "Nanti saja" }).click();
  await pasang(p).waitFor({ state: "detached" });
  await p.reload(); await p.waitForTimeout(600);
  cek("panduan hanya muncul sekali", (await pasang(p).count()) === 0);

  await p.goto(B + "/akun");
  cek("pesanan masuk ke akun", (await p.locator(`a[href="/pesanan/${o.kode}"]`).count()) === 1);
  cek("alamat tersimpan di akun", (await p.locator("textarea[name=jalan]").inputValue()) === "Jl. Uji Akun No. 7" && (await p.locator("input[name=kode_pos]").inputValue()) === "40111");
  await p.screenshot({ path: `${OUT}/${lebar}-akun.png`, fullPage: true });
  await p.getByRole("button", { name: "Pasang di layar utama" }).click();
  await pasang(p).waitFor(); cek("panduan bisa dibuka lagi dari Akun", true); await p.keyboard.press("Escape");

  await slugReady(p);
  const kel = p.getByLabel("Kelurahan/desa"); await kel.locator("option").nth(1).waitFor({ state: "attached" });
  await p.waitForTimeout(300);
  const terisi = {
    nama: await p.getByLabel("Nama lengkap").inputValue(), kota: await p.getByLabel("Kota/kabupaten").inputValue(),
    kel: await kel.inputValue(), kec: await p.getByLabel("Kecamatan").inputValue(), jalan: await p.getByLabel("Jalan, nomor rumah, patokan").inputValue(),
  };
  cek("order berikutnya terisi otomatis", terisi.nama === "Budi Uji" && terisi.kota === "Kota Bandung" && terisi.kel === o.kelurahan && terisi.kec === o.kecamatan && terisi.jalan === "Jl. Uji Akun No. 7", JSON.stringify(terisi));
  await p.screenshot({ path: `${OUT}/${lebar}-terisi.png`, fullPage: true });
  await p.locator("input[type=checkbox]").check();
  await Promise.all([p.waitForURL("**/pesanan/**"), p.click("#form-pesan button[type=submit]")]);
  const kode2 = new URL(p.url()).pathname.split("/").pop();
  await bayar(p); await p.waitForTimeout(2500);
  cek("sudah punya akun → tidak ada popup setelah bayar", (await wajib(p).count()) === 0);
  await p.goto(B + "/akun");
  cek("pesanan kedua langsung ada di akun", (await p.locator(`a[href="/pesanan/${kode2}"]`).count()) === 1);

  await p.getByRole("button", { name: "Keluar" }).click(); await p.waitForURL("**/masuk");
  await p.goto(B + "/akun"); cek("setelah keluar /akun minta masuk", p.url().includes("/masuk"));
  await p.screenshot({ path: `${OUT}/${lebar}-masuk.png`, fullPage: true });
  await p.locator("main input[name=email]").fill(email); await p.locator("main input[name=password]").fill("salah-sekali");
  await p.locator("main form").getByRole("button", { name: "Masuk", exact: true }).click();
  await p.getByText("Email atau password salah").waitFor(); cek("password salah ditolak", true);
  await p.locator("main input[name=password]").fill(SANDI);
  await p.locator("main form").getByRole("button", { name: "Masuk", exact: true }).click();
  await p.waitForURL("**/akun"); cek("masuk lagi berhasil", true);

  // pemilik akun yang sedang keluar lalu memesan lagi: popup tetap bisa dilewati dengan email + password lamanya
  const u = await baru(lebar);
  const ou = await pesan(u.p, "Budi Uji");
  await bayar(u.p); await wajib(u.p).waitFor();
  await wajib(u.p).locator("input[name=email]").fill(email);
  await wajib(u.p).locator("input[name=password]").fill("salah-sekali");
  await wajib(u.p).getByRole("button", { name: "Buat akun" }).click();
  await u.p.getByText("sudah punya akun").waitFor(); cek("email lama + password salah ditolak", (await wajib(u.p).count()) === 1);
  await wajib(u.p).locator("input[name=password]").fill(SANDI);
  await wajib(u.p).getByRole("button", { name: "Buat akun" }).click();
  await wajib(u.p).waitFor({ state: "detached" });
  await u.p.goto(B + "/akun");
  cek("email lama + password benar → pesanan tersambung", (await u.p.locator(`a[href="/pesanan/${ou.kode}"]`).count()) === 1);
  await u.c.close();

  // akun lain: lewat Google tiruan, dari popup wajib
  const g = await baru(lebar);
  const og = await pesan(g.p, "Sari Google");
  await bayar(g.p); await wajib(g.p).waitFor();
  await wajib(g.p).getByRole("button", { name: "Daftar dengan Google" }).click();
  await g.p.waitForURL("**/akun/google-tiruan**");
  await g.p.locator("main input[name=nama]").waitFor();
  cek("halaman Google tiruan tidak tertutup popup", (await wajib(g.p).count()) === 0);
  await g.p.screenshot({ path: `${OUT}/${lebar}-google.png`, fullPage: true });
  await g.p.locator("main input[name=nama]").fill("Sari Google");
  await g.p.locator("main input[name=email]").fill(email);
  await g.p.getByRole("button", { name: "Lanjutkan" }).click();
  await g.p.getByText("terdaftar dengan password").waitFor(); cek("Google tiruan tidak bisa mengambil alih akun ber-password", true);
  await g.p.locator("main input[name=email]").fill(`google.${lebar}.${CAP}@contoh.test`);
  await g.p.getByRole("button", { name: "Lanjutkan" }).click();
  await pasang(g.p).waitFor(); cek("daftar lewat Google berhasil", true);
  await g.p.goto(B + "/akun");
  cek("akun Google berisi pesanannya sendiri", (await g.p.locator(`a[href="/pesanan/${og.kode}"]`).count()) === 1);
  cek("tidak melihat pesanan akun lain", (await g.p.locator(`a[href="/pesanan/${o.kode}"], a[href="/pesanan/${kode2}"]`).count()) === 0);
  await g.p.goto(B + "/admin/ular"); cek("akun pembeli tidak bisa masuk admin", g.p.url().includes("/admin/masuk"));
  await g.c.close();

  // cookie klaim palsu diabaikan
  const x = await baru(lebar);
  await x.c.addCookies([{ name: "pbp_pesanan", value: Buffer.from(JSON.stringify({ k: [o.kode], p: {} })).toString("base64url") + ".palsu", url: B }]);
  await x.p.goto(B + "/daftar");
  await x.p.locator("main input[name=nama]").fill("Orang Lain"); await x.p.locator("main input[name=email]").fill(`lain.${lebar}.${CAP}@contoh.test`);
  await x.p.locator("main input[name=password]").fill("pendek1");
  await x.p.getByRole("button", { name: "Buat akun" }).click(); await x.p.waitForTimeout(500);
  cek("password < 8 karakter ditolak", x.p.url().includes("/daftar"));
  await x.p.locator("main input[name=password]").fill(SANDI);
  await x.p.getByRole("button", { name: "Buat akun" }).click(); await pasang(x.p).waitFor();
  await x.p.goto(B + "/akun");
  cek("cookie palsu tidak bisa mengambil pesanan orang", (await x.p.locator('a[href^="/pesanan/PBP"]').count()) === 0);
  await x.c.close();

  // latar & lebar halaman
  const l = await baru(lebar);
  for (const jalur of ["/masuk", "/daftar"]) {
    await l.p.goto(B + jalur);
    const r = await l.p.evaluate(() => ({ geser: document.documentElement.scrollWidth - innerWidth, hias: document.querySelectorAll("main svg[aria-hidden=true].absolute").length }));
    cek(`${jalur}: tanpa gulir samping, ada hiasan`, r.geser <= 0 && r.hias >= 4, JSON.stringify(r));
  }
  await l.p.screenshot({ path: `${OUT}/${lebar}-daftar.png`, fullPage: true });
  await l.c.close();
  await c.close();
}

{
  const { c, p } = await baru(1280);
  const m = await (await p.request.get(B + "/manifest.webmanifest")).json();
  cek("manifest standalone + 3 ikon", m.display === "standalone" && m.icons.length === 3);
  for (const i of [...m.icons.map((x) => x.src), "/ikon/apple-180.png"]) cek(`ikon ${i}`, (await p.request.get(B + i)).status() === 200);
  await p.goto(B + "/");
  cek("head memuat manifest + apple-touch-icon", (await p.locator('link[rel=manifest]').count()) === 1 && (await p.locator('link[rel=apple-touch-icon]').count()) === 1);
  await c.close();
}
cek("tanpa error console", galatKonsol.length === 0, galatKonsol.slice(0, 5).join(" | "));
await b.close();
console.log(gagal ? `${gagal} GAGAL` : "SEMUA LOLOS");
process.exit(gagal ? 1 : 0);
