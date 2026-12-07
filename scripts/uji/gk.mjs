// Uji browser kelompok G+K, mode mock. Server di BASE, data: node scripts/uji/seed-dashboard.mjs (dengan email pembeli).
// node --env-file=.env.local scripts/uji/gk.mjs   (OUT=folder tangkapan layar). Bagian nota butuh kartu KirimUlangEmail terpasang di detail transaksi.
import { chromium } from "playwright";
import { mkdirSync, readdirSync } from "node:fs";
const BASE = process.env.BASE ?? "http://localhost:3141", OUT = process.env.OUT ?? "/tmp/gk";
mkdirSync(OUT, { recursive: true });
let gagal = 0;
const cek = (nama, ok, info = "") => { console.log(ok ? "OK  " : "GAGAL", nama, info); if (!ok) gagal++; };
const surat = () => { try { return readdirSync(".data/email-keluar").length; } catch { return 0; } };
const b = await chromium.launch({ channel: "chrome" });
for (const [nm, w, h] of [["desk", 1280, 860], ["hp", 375, 760]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  const err = [];
  p.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && err.push(m.text()));
  p.on("pageerror", (e) => err.push(String(e)));
  const buka = async (url) => { await p.goto(BASE + url); await p.waitForLoadState("networkidle"); };
  const tersimpan = async () => { await p.getByText("Tersimpan").last().waitFor({ timeout: 5000 }); };
  const lebar = async (apa) => cek(`${nm} ${apa} tanpa scroll horizontal`, (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  const foto = (n) => p.screenshot({ path: `${OUT}/${nm}-${n}.png` });
  await buka("/admin/masuk");
  await p.fill("input[name=email]", process.env.MOCK_ADMIN_EMAIL);
  await p.fill("input[name=password]", process.env.MOCK_ADMIN_PASSWORD);
  await p.getByRole("button", { name: /^Masuk/ }).click(); await p.waitForURL(/\/admin(\/|$)(?!masuk)/, { waitUntil: "commit" });

  for (const t of ["beranda", "perawatan", "faq", "testimoni", "gen"]) { await buka(`/admin/konten?tab=${t}`); await lebar(t); await foto(t); }

  const tanda = `Uji ${nm} ${Date.now()}`;
  await buka("/admin/konten?tab=beranda");
  await p.getByRole("textbox", { name: "Teks kecil", exact: true }).fill(tanda.slice(0, 60));
  await p.getByRole("button", { name: "Simpan" }).click(); await tersimpan();
  await buka("/");
  cek(`${nm} teks Beranda berubah di toko`, (await p.getByText(tanda).count()) > 0);

  await buka("/admin/konten?tab=faq");
  await p.getByRole("button", { name: "Tambah pertanyaan" }).click();
  await p.getByRole("textbox", { name: "Pertanyaan", exact: true }).last().fill(`${tanda}?`);
  await p.getByRole("textbox", { name: "Jawaban", exact: true }).last().fill("Jawaban uji.");
  await p.getByRole("button", { name: "Simpan" }).click(); await tersimpan();
  await buka("/faq");
  cek(`${nm} FAQ baru tampil`, (await p.getByText(`${tanda}?`).count()) > 0);

  await buka("/admin/konten?tab=perawatan");
  await p.getByRole("button", { name: "Tambah bab" }).click();
  await p.getByRole("textbox", { name: "Judul", exact: true }).last().fill(tanda);
  await p.getByRole("textbox", { name: /^Isi/ }).last().fill("## Sub\n- satu");
  await p.getByRole("button", { name: "Pratinjau" }).last().click();
  cek(`${nm} pratinjau bab`, await p.getByRole("heading", { name: "Sub" }).isVisible());
  await p.getByRole("button", { name: "Simpan" }).click(); await tersimpan();
  await buka("/perawatan");
  cek(`${nm} bab tampil di Perawatan`, (await p.getByText(tanda).count()) > 0);

  await buka("/admin/konten?tab=testimoni");
  await p.getByRole("button", { name: "Tambah testimoni" }).click();
  await p.getByRole("button", { name: "Screenshot WA" }).last().click();
  await p.getByRole("textbox", { name: "Nama", exact: true }).last().fill(tanda.slice(0, 60));
  await p.getByRole("button", { name: "Simpan" }).click();
  await p.getByText("perlu gambar").waitFor({ timeout: 5000 });
  cek(`${nm} screenshot tanpa gambar ditolak`, true);
  await p.locator('input[type=file]').last().setInputFiles("public/foto/ular-01.jpg");
  await p.locator("li").filter({ has: p.locator("input[type=file]") }).last().getByText("Ganti screenshot").waitFor();
  await p.getByRole("button", { name: "Simpan" }).click(); await tersimpan();
  await buka("/");
  await p.getByRole("button", { name: `Perbesar chat dari ${tanda.slice(0, 60)}` }).click();
  cek(`${nm} screenshot terbuka layar penuh`, await p.locator("dialog[open]").isVisible());
  await foto("beranda-screenshot");

  const gen = `Gen Uji ${nm}`;
  await buka("/admin/konten?tab=gen");
  await p.getByRole("button", { name: "Tambah gen" }).click();
  await p.getByRole("textbox", { name: "Nama", exact: true }).fill(gen);
  await p.getByRole("button", { name: "Simpan gen" }).click(); await tersimpan();
  await buka(`/kalkulator-gen?gen=${encodeURIComponent(gen)}`);
  cek(`${nm} Uji di kalkulator memilih gen baru`, (await p.getByText(gen).count()) > 0);
  await buka("/admin/konten?tab=gen");
  await p.getByLabel("Cari gen").fill(gen);
  await p.getByRole("button", { name: `Edit ${gen}` }).click();
  await p.getByRole("button", { name: `Hapus gen ${gen}` }).click();
  await p.getByRole("button", { name: "Ya, hapus" }).click(); await tersimpan();
  await buka("/admin/konten?tab=gen");
  await p.getByLabel("Cari gen").fill(gen);
  cek(`${nm} gen terhapus`, (await p.getByRole("button", { name: `Edit ${gen}` }).count()) === 0);

  if (nm === "desk") {
    const awal = surat();
    await buka("/admin/transaksi?tab=menunggu");
    await p.getByRole("link", { name: /Andi Wijaya/ }).first().click(); await p.waitForURL(/transaksi\/.+/);
    await p.getByRole("button", { name: "Acc", exact: true }).click();
    await p.getByRole("button", { name: "Kirim ulang nota" }).waitFor({ timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(1500); await p.reload(); await p.waitForLoadState("networkidle");
    cek("nota terkirim otomatis setelah acc", surat() === awal + 1, `${awal} → ${surat()}`);
    await p.getByRole("button", { name: "Kirim ulang nota" }).click();
    await p.getByText("Nota terkirim ke pembeli@uji.test").waitFor({ timeout: 8000 });
    cek("kirim ulang", surat() === awal + 2);
    await p.getByRole("region", { name: "Email nota" }).screenshot({ path: `${OUT}/email-kartu.png` });
  }
  cek(`${nm} tanpa error console`, err.length === 0, err.slice(0, 3).join(" | "));
  await ctx.close();
}
await b.close();
console.log(gagal ? `${gagal} GAGAL` : "SEMUA LOLOS");
process.exit(gagal ? 1 : 0);
