// Data contoh Dashboard admin (mode mock): mengisi .data/ folder kerja ini. Jalankan: node scripts/uji/seed-dashboard.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const tmp = mkdtempSync(path.join(tmpdir(), "pbp-uji-"));
const stub = path.join(tmp, "stub", "server-only");
mkdirSync(stub, { recursive: true });
writeFileSync(path.join(stub, "index.js"), "");
writeFileSync(path.join(tmp, "tsconfig.json"), JSON.stringify({
  compilerOptions: { target: "ES2020", module: "commonjs", moduleResolution: "node10", outDir: path.join(tmp, "build"), rootDir: root, esModuleInterop: true, resolveJsonModule: true, skipLibCheck: true, strict: false, noEmit: false, incremental: false, jsx: "preserve", types: ["node"], typeRoots: [path.join(root, "node_modules/@types")] },
  include: [path.join(root, "lib/**/*.ts")],
  exclude: [path.join(root, "lib/ai/**"), path.join(root, "lib/repo/ai.ts")], // kelompok D memakai alias @/ dan tidak dibutuhkan uji ini
}));
execFileSync("npx", ["tsc", "-p", path.join(tmp, "tsconfig.json")], { cwd: root, stdio: "inherit" });
const run = root; // .data/ di folder proyek (diabaikan git)
process.chdir(run);
process.env.NODE_PATH = [path.join(tmp, "stub"), path.join(root, "node_modules")].join(path.delimiter);
(await import("node:module")).default._initPaths();
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
const req = createRequire(path.join(tmp, "build/x.js"));
const B = (p) => req(path.join(tmp, "build/lib", p));
const { repoTransaksi: T } = B("repo/transaksi.js");
const { repoPengaturan: P } = B("repo/pengaturan.js");
const { penyimpan } = B("repo/penyimpan.js");
const { repo } = B("repo/index.js");

await P.simpan({ rekening_list: [{ bank: "BCA", no: "1234567890", atas_nama: "Presiden Ball Python" }] });
await P.simpanTarif([{ jenis: "kelompok", kunci: "jawa", tarif_per_kg: 30000 }]);
const semua = await repo.listUlarPublik();
const ready = semua.filter((u) => u.status.kode === "ready");
const po = semua.filter((u) => u.status.kode === "po");
const d = (slug, o = {}) => ({ slug, tipe: "order", nama: "Budi", hp: "081234567890", alamat: "Jl. Mawar 12", kota: "Bandung", kode_pos: "40111", provinsi: "Jawa Barat", ipHash: "seed", ...o });
const oid = async (kode) => (await penyimpan.orderByKode(kode)).id;
const bayar = async (kode, f) => { await T.kirimBukti({ kode, buktiPath: "x.webp", rekeningTujuan: "BCA" }); if (f === "acc") { const p = (await penyimpan.paymentsOf(await oid(kode))).at(-1); await T.acc(p.id); } };

const a = await T.buat(d(ready[0].slug, { nama: "Andi Wijaya", hp: "081200000001" })); await bayar(a.kode);              // bukti menunggu
const b = await T.buat(d(ready[1].slug, { nama: "Bunga Lestari", hp: "081200000002" })); await bayar(b.kode, "acc");      // lunas bulan ini
await T.kirim(await oid(b.kode), { kurir: "JNE", resi: "JN123", ongkirAktual: 55000 }); await T.aksiStatus(await oid(b.kode), "selesai");
const c = await T.buat(d(ready[2].slug, { nama: "Candra Putra", hp: "081200000003" }));                                    // tahanan
await penyimpan.patchOrder(await oid(c.kode), { batas_bayar: new Date(Date.now() + 3 * 3_600_000).toISOString() });
const k = await T.buat(d(ready[3].slug, { tipe: "booking", dp_persen: 30, nama: "Dewi Anggraini", hp: "081200000004" })); await bayar(k.kode, "acc"); // H-3
await penyimpan.patchOrder(await oid(k.kode), { booking_batas: new Date(Date.now() + 2.5 * 86_400_000).toISOString() });
if (po[0]) { const q = await T.buat(d(po[0].slug, { tipe: "po", dp_persen: 50, nama: "Eka Saputra", hp: "081200000005" })); await bayar(q.kode, "acc"); await T.aksiStatus(await oid(q.kode), "batal", "Ular tidak jadi ada"); } // refund belum
console.log("seed selesai");
