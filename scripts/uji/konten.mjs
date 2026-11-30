// Uji kelompok C: /perawatan, /faq, komponen Beranda (lewat halaman sementara /uji-konten bila ada).
// Komponen Beranda diuji lewat halaman SEMENTARA app/(toko)/uji-konten/page.tsx (render <TestimoniBeranda/><GaleriTerkirim/><FaqRingkas/>); tanpa halaman itu bagiannya dilewati.
// Port dev 3101 (3100 sering dipakai worktree lain); butuh Google Chrome terpasang (channel chrome).
// Menulis fixture BERTANDA [CONTOH] ke .data/mock-konten.json lalu menghapusnya. Jalankan dev server di :3100.
import { chromium } from "playwright";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
const B = "http://localhost:3101", OUT = process.env.OUT ?? "/tmp";
const FIX = ".data/mock-konten.json";
const ok = (n, v, i = "") => { console.log(v ? "LOLOS" : "GAGAL", n, i); if (!v) process.exitCode = 1; };
const b = await chromium.launch({ channel: "chrome" });
async function buka(lebar, tinggi, fn) {
  const ctx = await b.newContext({ viewport: { width: lebar, height: tinggi }, hasTouch: lebar < 600 });
  const p = await ctx.newPage();
  const galat = [];
  p.on("console", (m) => m.type() === "error" && galat.push(m.text()));
  p.on("pageerror", (e) => galat.push(String(e)));
  await fn(p, lebar);
  ok(`tanpa error console (${lebar}px)`, galat.length === 0, galat.join(" | ").slice(0, 300));
  await ctx.close();
}

// 1) Keadaan bawaan: tanpa fixture
rmSync(FIX, { force: true });
await buka(375, 700, async (p) => {
  await p.goto(B + "/perawatan", { waitUntil: "networkidle" });
  ok("perawatan kosong: pesan jujur + tombol WA", (await p.locator("text=Panduannya sedang disiapkan").count()) === 1 && (await p.locator('a:has-text("Tanya via WA")').count()) >= 1);
  await p.screenshot({ path: OUT + "/konten-perawatan-kosong-375.png" });
  await p.goto(B + "/faq", { waitUntil: "networkidle" });
  ok("faq: 11 pertanyaan bawaan", (await p.locator("main ul li h3 button").count()) === 11);
  await p.screenshot({ path: OUT + "/konten-faq-375.png" });
});

// 2) Fixture CONTOH
mkdirSync(".data", { recursive: true });
const foto = ["albino-ball-python.jpg", "black-pastel-ball-python.jpg", "butter-champagne-ball-python-at-pinellas.jpg"].map((f) => "/mock/foto/" + f);
writeFileSync(FIX, JSON.stringify({
  perawatan: { diperbarui: "2026-11-30T05:00:00Z", bab: [
    { id: "kandang", judul: "[CONTOH] Kandang", isi: "Ini teks **contoh** untuk menguji tampilan.\n\n## Sub-judul contoh\n\n- butir satu\n- butir dua\n\nParagraf *miring* contoh.", gambar_url: foto[0], gambar_alt: "Foto contoh" },
    { id: "suhu", judul: "[CONTOH] Suhu dan kelembapan", isi: "Teks contoh kedua." },
    { id: "pakan", judul: "[CONTOH] Pakan", isi: "Teks contoh ketiga." },
  ] },
  faqs: [
    { id: "a", pertanyaan: "[CONTOH] Satu?", jawaban: "Jawaban contoh satu.", kategori: "Booking", tampil_beranda: true, urutan: 1 },
    { id: "b", pertanyaan: "[CONTOH] Dua?", jawaban: "Jawaban contoh dua.", kategori: "PO", tampil_beranda: true, urutan: 2 },
    { id: "c", pertanyaan: "[CONTOH] Tiga?", jawaban: "Jawaban contoh tiga.", kategori: "Booking", tampil_beranda: false, urutan: 3 },
  ],
  testimoni: [
    { id: "t1", nama: "[CONTOH] Nama Satu", kota: "Kota Contoh", isi: "Testimoni contoh, bukan ulasan asli. ".repeat(3), foto_url: foto[1], urutan: 1, tampil: true },
    { id: "t2", nama: "[CONTOH] Nama Dua", kota: null, isi: "Testimoni contoh kedua, bukan ulasan asli.", foto_url: null, urutan: 2, tampil: true },
    { id: "t3", nama: "[CONTOH] Nama Tiga", kota: "Kota Contoh", isi: "Testimoni contoh ketiga. ".repeat(6), foto_url: null, urutan: 3, tampil: true },
    { id: "t5", nama: "[CONTOH] Nama Empat", kota: null, isi: "Testimoni contoh keempat.", foto_url: null, urutan: 3.5, tampil: true },
    { id: "t6", nama: "[CONTOH] Nama Lima", kota: "Kota Contoh", isi: "Testimoni contoh kelima.", foto_url: null, urutan: 3.6, tampil: true },
    { id: "t4", nama: "[CONTOH] Tersembunyi", kota: null, isi: "Tidak boleh tampil.", foto_url: null, urutan: 4, tampil: false },
    { id: "g1", nama: "[CONTOH] Foto Satu", kota: "Kota Contoh", isi: null, foto_url: foto[0], urutan: 5, tampil: true },
    { id: "g2", nama: "[CONTOH] Foto Dua", kota: null, isi: null, foto_url: foto[2], urutan: 6, tampil: true },
  ],
}));

for (const [w, h] of [[375, 700], [1280, 800]]) {
  await buka(w, h, async (p) => {
    await p.goto(B + "/perawatan", { waitUntil: "networkidle" });
    ok("perawatan: 3 bab + daftar isi", (await p.locator("article section").count()) === 3 && (await p.locator('nav[aria-label="Daftar isi"] a').count()) === 3);
    ok("perawatan: teks sederhana (tebal, daftar, sub-judul)", (await p.locator("article strong").count()) === 1 && (await p.locator("article li").count()) === 2 && (await p.locator("article h3").count()) === 1);
    ok("perawatan: tanggal diperbarui", (await p.locator("text=Terakhir diperbarui 30 November 2026").count()) === 1);
    await p.locator('nav[aria-label="Daftar isi"] a:has-text("Pakan")').click();
    await p.waitForTimeout(300);
    ok("daftar isi melompat ke bab", await p.evaluate(() => location.hash === "#pakan"));
    await p.evaluate(() => scrollTo(0, 0));
    await p.screenshot({ path: `${OUT}/konten-perawatan-${w}.png`, fullPage: true });

    await p.goto(B + "/faq#booking", { waitUntil: "networkidle" });
    ok("faq#booking membuka kategori Booking", (await p.locator("main ul li h3 button").count()) === 2 && (await p.locator('button[aria-pressed=true]').textContent()) === "Booking");
    await p.locator('button:has-text("[CONTOH] Satu?")').click();
    ok("accordion terbuka (aria-expanded)", (await p.locator('button:has-text("[CONTOH] Satu?")').getAttribute("aria-expanded")) === "true");
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/konten-faq-buka-${w}.png`, fullPage: true });
    await p.locator('button:has-text("Semua")').click();
    await p.fill('input[type=search]', "dua");
    ok("faq cari", (await p.locator("main ul li h3 button").count()) === 1);
    await p.fill('input[type=search]', "zzzz");
    ok("faq cari kosong: pesan + reset", (await p.locator("text=Tidak ada pertanyaan yang cocok").count()) === 1);

    const r = await p.goto(B + "/uji-konten", { waitUntil: "networkidle" });
    if (r && r.status() === 200) {
      ok("beranda: testimoni (yang tersembunyi tidak tampil)", (await p.locator('ul[aria-label="Testimoni pembeli"] li').count()) === 5);
      ok("beranda: galeri 3 foto", (await p.locator('section[aria-label="Galeri sudah terkirim"] li').count()) === 3);
      ok("beranda: faq ringkas 2 item + link /faq", (await p.locator('section[aria-label="FAQ ringkas"] h3').count()) === 2 && (await p.locator('a[href="/faq"]').count()) >= 1);
      if (w >= 1024) {
        const sebelum = await p.evaluate(() => document.querySelector('ul[aria-label="Testimoni pembeli"]').scrollLeft);
        await p.click('button[aria-label="Testimoni berikutnya"]'); await p.waitForTimeout(700);
        ok("testimoni geser dengan tombol panah", (await p.evaluate(() => document.querySelector('ul[aria-label="Testimoni pembeli"]').scrollLeft)) > sebelum);
      }
      await p.screenshot({ path: `${OUT}/konten-beranda-${w}.png`, fullPage: true });
      await p.locator('section[aria-label="Galeri sudah terkirim"] button').first().click();
      await p.waitForSelector("[role=dialog]");
      await p.screenshot({ path: `${OUT}/konten-lightbox-${w}.png` });
      await p.keyboard.press("ArrowRight");
      ok("layar penuh: panah kanan ganti foto", (await p.locator("[role=dialog] p").textContent()).includes("2/3"));
      await p.keyboard.press("Escape");
      ok("layar penuh: Esc menutup", (await p.locator("[role=dialog]").count()) === 0);
      const sc = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      ok("tanpa gulir horizontal halaman", !sc);
    } else console.log("LEWAT komponen Beranda (halaman /uji-konten tidak ada)");
  });
}
rmSync(FIX, { force: true });
await b.close();
