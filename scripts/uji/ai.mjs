// Uji route Analisis AI (kelompok D). Pakai: node scripts/uji/ai.mjs tanpa-key | dengan-key  [port, default 3140]
// "dengan-key": dev dijalankan dengan GEMINI_API_KEY=kunci-uji-palsu dan GEMINI_BASE_URL=http://127.0.0.1:3199/v1beta (di .env.local).
// Server Gemini palsu dijalankan di sini; tidak ada panggilan ke Google.
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import http from "node:http";

const mode = process.argv[2] ?? "tanpa-key";
const port = process.argv[3] ?? "3140";
const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const exp = String(Date.now() + 3600_000);
const cookie = `pbp_admin=${exp}.${createHmac("sha256", env.MOCK_SESSION_SECRET).update(exp).digest("base64url")}`;
const URL_ = `http://localhost:${port}/api/admin/ai/analisis`;
let gagal = 0;
const cek = (nama, ok, info = "") => { if (!ok) gagal++; console.log(`${ok ? "LOLOS" : "GAGAL"}  ${nama}${info ? "  → " + info : ""}`); };
const post = (body, { auth = true, tipe = "application/json" } = {}) =>
  fetch(URL_, { method: "POST", headers: { "content-type": tipe, ...(auth ? { cookie } : {}) }, body: typeof body === "string" ? body : JSON.stringify(body) }).then(async (r) => ({ s: r.status, j: await r.json().catch(() => null) }));

if (mode === "tanpa-key") {
  let r = await post({ morph: "Banana Clown" }, { auth: false });
  cek("tanpa sesi → 401", r.s === 401);
  r = await post("bukan json", { tipe: "text/plain" });
  cek("content-type salah → 415", r.s === 415);
  r = await post({ morph: "   " });
  cek("morph kosong → 400 ramah", r.s === 400 && r.j?.ok === false, r.j?.pesan);
  r = await post({ morph: "Banana Clown" });
  cek("mock tanpa key → contoh demo bertanda demo", r.s === 200 && r.j?.demo === true && r.j?.dariCache === false && r.j?.teks.includes("DEMO"));
  r = await post({ morph: "Banana Clown" });
  cek("demo tidak masuk cache", r.j?.dariCache === false);
} else {
  let panggilan = [];
  const fake = http.createServer((req, res) => {
    let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => {
      const prompt = JSON.parse(b).contents[0].parts[0].text;
      panggilan.push({ url: req.url, key: req.headers["x-goog-api-key"], prompt });
      if (prompt.includes('"kuota-uji"')) { res.writeHead(429).end("{}"); return; }
      if (prompt.includes('"key-salah"')) { res.writeHead(403).end("{}"); return; }
      if (prompt.includes('"error-uji"')) { res.writeHead(500).end("{}"); return; }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: `Penjelasan palsu #${panggilan.length}` }] } }] }));
    });
  }).listen(3199);
  const r1 = await post({ morph: "Banana Clown" });
  cek("panggilan pertama → dari Gemini (bukan cache)", r1.s === 200 && r1.j?.dariCache === false && r1.j?.demo === false && r1.j?.teks === "Penjelasan palsu #1", r1.j?.teks);
  cek("key dikirim lewat header, bukan di URL", panggilan[0]?.key === "kunci-uji-palsu" && !panggilan[0]?.url.includes("key="));
  cek("prompt melarang klaim ular tertentu", /Jangan mengarang klaim/.test(panggilan[0]?.prompt ?? ""));
  const r2 = await post({ morph: "clown  BANANA" });
  cek("morph sama (urutan/huruf beda) → cache, tanpa panggilan baru", r2.j?.dariCache === true && r2.j?.teks === "Penjelasan palsu #1" && panggilan.length === 1);
  const r3 = await post({ morph: "Banana Clown", buatUlang: true });
  cek("Buat ulang → lewati cache, panggil lagi, cache diperbarui", r3.j?.dariCache === false && r3.j?.teks === "Penjelasan palsu #2" && panggilan.length === 2);
  const r4 = await post({ morph: "Banana Clown" });
  cek("setelah buat ulang, cache berisi hasil baru", r4.j?.dariCache === true && r4.j?.teks === "Penjelasan palsu #2");
  const k = await post({ morph: "kuota-uji" });
  cek("429 → pesan ramah 'Kuota AI habis'", k.s === 429 && /Kuota AI habis, coba lagi nanti/.test(k.j?.pesan ?? ""), k.j?.pesan);
  const ks = await post({ morph: "key-salah" });
  cek("403 → dianggap key bermasalah, pesan ramah", ks.s === 503 && ks.j?.kode === "tanpa_key");
  const e = await post({ morph: "error-uji" });
  cek("500 → pesan ramah, tanpa teks palsu", e.s === 502 && e.j?.ok === false && !e.j?.teks);
  const k2 = await post({ morph: "kuota-uji" });
  cek("hasil gagal tidak masuk cache", k2.s === 429);
  fake.close();
}
console.log(gagal ? `\n${gagal} GAGAL` : "\nSemua lolos");
process.exit(gagal ? 1 : 0);
