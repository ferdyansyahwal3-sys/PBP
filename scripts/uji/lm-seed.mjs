// Data contoh untuk melihat Keuangan & Laporan di mode mock. MENIMPA .data/mock-transaksi.json dan mock-pengeluaran.json.
// Jalankan dari akar proyek: node scripts/uji/lm-seed.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";

const root = process.cwd();
const tmp = mkdtempSync(path.join(tmpdir(), "pbp-seed-"));
mkdirSync(path.join(tmp, "stub", "server-only"), { recursive: true });
writeFileSync(path.join(tmp, "stub", "server-only", "index.js"), "");
writeFileSync(path.join(tmp, "tsconfig.json"), JSON.stringify({
  compilerOptions: { target: "ES2020", module: "commonjs", moduleResolution: "node10", outDir: path.join(tmp, "build"), rootDir: root, esModuleInterop: true, resolveJsonModule: true, skipLibCheck: true, strict: false, noEmit: false, incremental: false, types: ["node"], typeRoots: [path.join(root, "node_modules/@types")] },
  include: [path.join(root, "lib/**/*.ts")],
  exclude: [path.join(root, "lib/ai/**"), path.join(root, "lib/repo/ai.ts")],
}));
execFileSync("npx", ["tsc", "-p", path.join(tmp, "tsconfig.json")], { cwd: root, stdio: "inherit" });
process.env.NODE_PATH = [path.join(tmp, "stub"), path.join(root, "node_modules")].join(path.delimiter);
(await import("node:module")).default._initPaths();
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
for (const n of ["transaksi", "pengeluaran"]) rmSync(path.join(root, ".data", `mock-${n}.json`), { force: true });
const req = createRequire(path.join(tmp, "build/x.js"));
const B = (p) => req(path.join(tmp, "build/lib", p));
const { repoTransaksi: T } = B("repo/transaksi.js");
const { repoPengaturan: P } = B("repo/pengaturan.js");
const { repoPengeluaran: E } = B("repo/pengeluaran.js");
const { penyimpan } = B("repo/penyimpan.js");
const { repo } = B("repo/index.js");

await P.simpan({ rekening_list: [{ bank: "BCA", no: "1234567890", atas_nama: "PBP" }, { bank: "Mandiri", no: "999000111", atas_nama: "PBP" }] });
await P.simpanTarif(["jawa", "sumatra", "kalimantan", "sulawesi", "bali_nusra"].map((kunci, i) => ({ jenis: "pulau", kunci, tarif_per_kg: 30000 + i * 10000 })));
const ular = (await repo.listUlarPublik()).filter((u) => u.status.kode === "ready");
const hari = (n) => new Date(Date.now() - n * 86_400_000).toISOString();
const provinsi = ["Jawa Barat", "DKI Jakarta", "Jawa Timur", "Jawa Barat", "Jawa Tengah"];
let no = 0;
async function buat(tipe, nama) {
  const u = ular[no];
  const h = await T.buat({ slug: u.slug, tipe, nama, hp: "08121111" + String(1000 + no), alamat: "Jl. Contoh 1", kota: "Kota", kode_pos: "40111", provinsi: provinsi[no % 5], ipHash: "seed" + no, dp_persen: tipe === "order" ? null : 50 });
  no++;
  if (!h.ok) throw new Error(h.error);
  return penyimpan.orderByKode(h.kode);
}
/** kirim bukti, acc, lalu mundurkan tanggal acc */
async function bayar(o, lalu, token) {
  const r = await T.kirimBukti({ kode: o.kode, token, buktiPath: "contoh.webp", rekeningTujuan: no % 2 ? "BCA" : "Mandiri" });
  if (!r.ok) throw new Error(r.error);
  const p = (await penyimpan.paymentsOf(o.id)).at(-1);
  await T.acc(p.id);
  await penyimpan.patchPayment(p.id, { dikonfirmasi_pada: hari(lalu) });
}
for (const [nama, lalu, aktual] of [["Andi", 95, 25000], ["Bela", 65, null], ["Caca", 36, 40000], ["Dodi", 5, null], ["Eka", 2, 35000]]) {
  const o = await buat("order", nama);
  await bayar(o, lalu);
  await T.kirim(o.id, { kurir: "KALOG", resi: "R1", ongkirAktual: aktual });
}
// booking berjalan, booking hangus, PO berjalan, order batal (refund tertunda)
await bayar(await buat("booking", "Fajar"), 4);
const hangus = await buat("booking", "Gita"); await bayar(hangus, 40);
await penyimpan.patchOrder(hangus.id, { booking_mulai: hari(40), booking_batas: hari(3) });
await bayar(await buat("booking", "Hadi"), 10);
const batal = await buat("order", "Intan"); await bayar(batal, 3); await T.aksiStatus(batal.id, "batal", "contoh");

const kat = await E.kategori();
for (const [i, nominal, lalu, catatan] of [[0, 450000, 2, "ASF 30 ekor"], [2, 320000, 6, "Listrik rak"], [0, 380000, 33, "Mencit"], [3, 200000, 40, "Iklan IG"], [1, 600000, 70, "Boks baru"]])
  await E.simpan(null, { tanggal: hari(lalu).slice(0, 10), kategori_id: kat[i].id, nominal, catatan, nota_path: null, snake_id: null });

// modal sebagian ular terjual diisi, sisanya kosong supaya peringatan terlihat
const berkas = path.join(root, ".data", "mock-ular.json");
const mock = JSON.parse(readFileSync(berkas, "utf8"));
for (const u of mock.snakes) if (ular.slice(0, 4).some((x) => x.id === u.id)) u.modal = Math.round(u.harga * 0.45);
writeFileSync(berkas, JSON.stringify(mock));
console.log("OK seed:", no, "transaksi");
