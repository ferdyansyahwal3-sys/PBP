// Tes unit akun pembeli: tebakan perangkat/browser (M6), langkah pasang, tujuan aman. Jalankan: node --test scripts/uji/akun.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { deteksi, langkah, PERANGKAT } from "../../lib/panduan-pasang.ts";
import { tujuanAman } from "../../lib/akun-tujuan.ts";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";
const kasus = [
  ["iPhone Safari", `${IPHONE} Version/18.0 Mobile/15E148 Safari/604.1`, 5, "iphone", "safari", false],
  ["iPhone Chrome", `${IPHONE} CriOS/130.0 Mobile/15E148 Safari/604.1`, 5, "iphone", "chrome", false],
  ["iPhone Instagram", `${IPHONE} Mobile/15E148 Instagram 340.0`, 5, "iphone", "safari", true],
  ["iPad (menyamar Mac)", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15", 5, "ipad", "safari", false],
  ["Mac Safari", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15", 0, "laptop", "safari", false],
  ["Android Chrome", "Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36", 5, "android", "chrome", false],
  ["Android Samsung", "Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36", 5, "android", "samsung", false],
  ["Tablet Android", "Mozilla/5.0 (Linux; Android 14; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36", 5, "tablet", "chrome", false],
  ["Windows Edge", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36 Edg/130.0", 0, "laptop", "edge", false],
  ["Linux Firefox", "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0", 0, "laptop", "firefox", false],
];
for (const [nama, ua, sentuh, perangkat, peramban, dalam] of kasus)
  test(`deteksi ${nama}`, () => assert.deepEqual(deteksi(ua, sentuh), { perangkat, peramban, dalamAplikasi: dalam }));

test("setiap pasangan perangkat + browser punya langkah", () => {
  for (const p of PERANGKAT) for (const b of p.peramban) assert.ok(langkah(p.id, b).langkah.length >= 2, `${p.id}/${b}`);
});

test("tujuan setelah masuk hanya path sendiri", () => {
  assert.equal(tujuanAman("/pesanan/PBP-ABC"), "/pesanan/PBP-ABC");
  for (const jahat of ["https://jahat.test", "//jahat.test", "/\\jahat.test", "javascript:alert(1)", "", null]) assert.equal(tujuanAman(jahat), "/akun", String(jahat));
});
