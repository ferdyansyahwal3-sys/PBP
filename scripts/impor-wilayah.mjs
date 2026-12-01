// Memecah dataset wilayah (kode + nama: provinsi, kab/kota, kecamatan, kelurahan/desa) menjadi berkas statis kecil
// yang dimuat per kota saat pembeli memilih alamat.
// Sumber: github.com/cahyadsn/wilayah (db/wilayah.sql, lisensi MIT, data Kepmendagri No 300.2.2-2138 Tahun 2025).
// Pakai: node scripts/impor-wilayah.mjs <path/ke/wilayah.sql>
// Hasil: public/wilayah/index.json (provinsi → kab/kota) dan public/wilayah/kab/<kode>.json (kecamatan → kelurahan).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const sumber = process.argv[2];
if (!sumber) { console.error("Pakai: node scripts/impor-wilayah.mjs <wilayah.sql>"); process.exit(1); }
const sql = readFileSync(sumber, "utf8");
const baris = [...sql.matchAll(/\('([0-9.]+)','((?:[^'\\]|\\.|'')*)'\)/g)].map((m) => [m[1], m[2].replace(/\\'|''/g, "'").replace(/\\\\/g, "\\")]);

const prov = new Map(), kab = new Map(), kec = new Map();
const kel = [];
for (const [k, n] of baris) {
  const p = k.split(".").length;
  if (p === 1) prov.set(k, n); else if (p === 2) kab.set(k, n); else if (p === 3) kec.set(k, n); else if (p === 4) kel.push([k, n]);
}
if (prov.size < 30 || kab.size < 400 || kec.size < 6000 || kel.length < 70000) throw new Error(`Data tidak lengkap: ${prov.size}/${kab.size}/${kec.size}/${kel.length}`);

const kelPerKec = new Map();
for (const [k, n] of kel) { const kk = k.split(".").slice(0, 3).join("."); (kelPerKec.get(kk) ?? kelPerKec.set(kk, []).get(kk)).push([k, n]); }
const kecPerKab = new Map();
for (const [k, n] of kec) { const kk = k.split(".").slice(0, 2).join("."); (kecPerKab.get(kk) ?? kecPerKab.set(kk, []).get(kk)).push([k, n]); }

const urut = (a, b) => a[1].localeCompare(b[1], "id");
rmSync("public/wilayah", { recursive: true, force: true });
mkdirSync("public/wilayah/kab", { recursive: true });

const index = [...prov].map(([k, n]) => ({
  k, n,
  kab: [...kab].filter(([kk]) => kk.startsWith(k + ".")).sort(urut).map(([kk, nn]) => ({ k: kk, n: nn })),
})).sort((a, b) => a.n.localeCompare(b.n, "id"));
writeFileSync("public/wilayah/index.json", JSON.stringify(index));

let total = 0;
for (const [k] of kab) {
  const data = (kecPerKab.get(k) ?? []).sort(urut).map(([kk, nn]) => ({ k: kk, n: nn, kel: (kelPerKec.get(kk) ?? []).sort(urut).map(([a, b]) => ({ k: a, n: b })) }));
  const isi = JSON.stringify(data);
  total += isi.length;
  writeFileSync(`public/wilayah/kab/${k}.json`, isi);
}
console.log(`provinsi ${prov.size}, kab/kota ${kab.size}, kecamatan ${kec.size}, kelurahan/desa ${kel.length}; ${(total / 1e6).toFixed(1)} MB di public/wilayah/kab`);
