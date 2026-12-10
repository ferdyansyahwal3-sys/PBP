// Uji email nota lewat layanan asli dalam mode mock (tidak ada email yang benar-benar terkirim).
// node scripts/uji/email-nota.mjs [folder-hasil]
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const hasil = path.resolve(process.argv[2] ?? path.join(tmpdir(), "pbp-email-hasil"));
const tmp = mkdtempSync(path.join(tmpdir(), "pbp-email-"));
mkdirSync(path.join(tmp, "stub", "server-only"), { recursive: true });
writeFileSync(path.join(tmp, "stub", "server-only", "index.js"), "");
writeFileSync(path.join(tmp, "tsconfig.json"), JSON.stringify({
  compilerOptions: { target: "ES2020", module: "commonjs", moduleResolution: "node10", outDir: path.join(tmp, "build"), rootDir: root, esModuleInterop: true, resolveJsonModule: true, skipLibCheck: true, strict: false, noEmit: false, incremental: false, jsx: "preserve", types: ["node"], typeRoots: [path.join(root, "node_modules/@types")] },
  include: [path.join(root, "lib/**/*.ts")],
  exclude: [path.join(root, "lib/ai/**"), path.join(root, "lib/repo/ai.ts")],
}));
execFileSync("npx", ["tsc", "-p", path.join(tmp, "tsconfig.json")], { cwd: root, stdio: "inherit" });
const run = path.join(tmp, "run"); mkdirSync(run);
process.chdir(run);
process.env.NODE_PATH = [path.join(tmp, "stub"), path.join(root, "node_modules")].join(path.delimiter);
(await import("node:module")).default._initPaths();
for (const k of ["NEXT_PUBLIC_SUPABASE_URL", "GMAIL_APP_PASSWORD", "RESEND_API_KEY", "EMAIL_PENGIRIM"]) delete process.env[k]; // pastikan mode mock
process.env.NEXT_PUBLIC_SITE_URL = "https://www.presidenballpython.com";
const req = createRequire(path.join(tmp, "build/x.js"));
const B = (p) => req(path.join(tmp, "build/lib", p));
const { repoTransaksi: T } = B("repo/transaksi.js");
const { repoPengaturan: P } = B("repo/pengaturan.js");
const { penyimpan } = B("repo/penyimpan.js");
const { repo } = B("repo/index.js");
const { kirimNota } = B("email/nota-order.js");
const { buatNota } = B("email/nota.js");

await P.simpan({ wa: "081200000000", rekening_list: [{ bank: "BCA", no: "1234567890", atas_nama: "PBP" }], biaya_makan_mingguan: 25000 });
await P.simpanTarif([{ jenis: "pulau", kunci: "jawa", tarif_per_kg: 30000 }]);
const ready = (await repo.listUlarPublik()).filter((u) => u.status.kode === "ready");
const keluar = path.join(run, ".data", "email-keluar");
const berkas = () => { try { return readdirSync(keluar).sort(); } catch { return []; } };
mkdirSync(hasil, { recursive: true });

let urut = 0;
async function pesan(slug, o = {}) {
  urut++;
  const r = await T.buat({ slug, tipe: "order", nama: "Budi Santoso", hp: `08120000${1000 + urut}`, email: "pembeli@contoh.test", alamat: "Jl. Mawar No. 12, RT 01/RW 02, Kel. Sukajadi, Kec. Sukajadi", kota: "Kota Bandung", kode_pos: "40162", provinsi: "Jawa Barat", ipHash: `ip${urut}`, ...o });
  assert.ok(r.ok, r.error);
  return (await penyimpan.orderByKode(r.kode)).id;
}
async function bayar(id) {
  const o = await penyimpan.orderById(id);
  const r = await T.kirimBukti({ kode: o.kode, buktiPath: "x.webp", rekeningTujuan: "BCA" });
  assert.ok(r.ok, r.error);
  assert.ok((await T.acc((await penyimpan.paymentsOf(id)).at(-1).id)).ok);
}
async function ongkirTambahan(id, nominal, catatan) {
  const t = await T.tambahOngkir(id, { nominal, catatan });
  assert.ok(t.ok, t.error);
  assert.ok((await T.kirimBuktiTambahan({ token: t.path.split("/").pop(), buktiPath: "t.webp", rekeningTujuan: "BCA" })).ok);
  assert.ok((await T.accTambahan((await T.detail(id)).tambahan.at(-1).id)).ok);
}
async function kirim(nama, id) {
  await new Promise((r) => setTimeout(r, 5)); // nama berkas = jam, jangan bertabrakan
  const sebelum = berkas();
  const h = await kirimNota(id);
  assert.ok(h.ok, h.error);
  const baru = berkas().filter((f) => !sebelum.includes(f));
  assert.equal(baru.length, 1);
  cpSync(path.join(keluar, baru[0]), path.join(hasil, `${nama}.html`));
  const nota = buatNota(await T.detail(id), process.env.NEXT_PUBLIC_SITE_URL, { wa: (await P.get()).wa });
  writeFileSync(path.join(hasil, `${nama}.txt`), `${nota.subjek}\n\n${nota.teks}\n`);
  // versi teks dan HTML harus memuat nominal yang sama
  const angka = (s) => [...new Set(s.match(/Rp[\d.]+/g))].sort();
  assert.deepEqual(angka(nota.teks), angka(nota.html), `${nama}: nominal teks dan HTML beda`);
  assert.ok(nota.html.length < 90_000, "Gmail memotong email di atas ±102 KB");
  console.log("OK", nama, "·", nota.subjek);
}

// 1. order biasa
const a = await pesan(ready[0].slug); await bayar(a); await kirim("1-order-biasa", a);
// 2. setelah ongkir tambahan diterima
await ongkirTambahan(a, 50000, "Naik layanan sehari sampai"); await kirim("2-ongkir-tambahan", a);
// 3. nama/alamat panjang + baris terbanyak: booking, DP, biaya makan (nota DP), lalu pelunasan + 4 ongkir tambahan
const b = await pesan(ready[1].slug, { tipe: "booking", dp_persen: 30, nama: "Raden Mas Muhammad Alexander Wijayakusumaningrat Purbodiningrat", email: "alamat.email.yang.sangat.panjang.sekali@contoh.test", alamat: "Perumahan Griya Taman Sari Indah Permai Blok AA-17 Nomor 128B, JalanTanpaSpasiYangPanjangSekaliUntukUjiPemotonganBarisDiLayarHP, dekat pos ronda sebelah masjid, RT 012/RW 013, Kel. Sukamaju Baru, Kec. Tapos", kota: "Kabupaten Bandung Barat" });
await bayar(b); await kirim("3a-booking-dp", b);
for (const k of ["ASF", "Rat", "Mencit"]) assert.ok((await T.tambahFotoMakan(b, { path: "m.webp", keterangan: k })).ok);
assert.ok((await T.buatTagihan(b)).ok);
const ob = await penyimpan.orderById(b);
assert.ok((await T.kirimBukti({ kode: ob.kode, token: ob.token_tagihan, buktiPath: "l.webp", rekeningTujuan: "BCA" })).ok);
assert.ok((await T.acc((await penyimpan.paymentsOf(b)).at(-1).id)).ok);
for (const [n, c] of [[50000, "Naik layanan sehari sampai"], [25000, "Packing kayu tambahan supaya aman di perjalanan jauh antar pulau"], [15000, "Heat pack"], [10000, "Asuransi pengiriman"]]) await ongkirTambahan(b, n, c);
await kirim("3b-panjang-banyak-baris", b);
// 4. tanpa email: tidak ada yang terkirim, admin dapat pesan jelas
const c = await pesan(ready[2].slug, { email: null }); await bayar(c);
const n = berkas().length;
const h = await kirimNota(c);
assert.deepEqual(h, { ok: false, error: "Pembeli tidak mengisi email" });
assert.equal(berkas().length, n);
console.log("OK 4-tanpa-email ·", h.error);

console.log("Hasil:", hasil);
console.log(readFileSync(path.join(hasil, "1-order-biasa.txt"), "utf8"));
