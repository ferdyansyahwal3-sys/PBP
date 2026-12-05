// Uji RPC transaksi pada database nyata (PGlite): kunci ular, dua pembeli bersamaan, anti-iseng, kedaluwarsa.
// Jalankan: node scripts/uji/transaksi-db.mjs
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const dir = "supabase/migrations";
const db = new PGlite();
await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin; create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text); alter table storage.objects enable row level security;`);
await db.exec(readFileSync("scripts/stub-auth.sql", "utf8"));
for (const f of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) await db.exec(readFileSync(`${dir}/${f}`, "utf8"));
await db.exec(readFileSync("supabase/seed_demo.sql", "utf8"));

const ular = (await db.query("select id, slug from snakes where tampil and status_dasar='tersedia' order by slug limit 5")).rows;
const po = (await db.query("select id from snakes where tampil and status_dasar='po' limit 1")).rows[0];
let n = 0;
const param = (snake, hp, ip, tipe = "order", jam = 24) => ({
  snake_id: snake, tipe, nama: "Uji", hp, ip_hash: ip, alamat: "Jl. Uji 1", kota: "Bandung", kode_pos: "40111",
  wilayah_mode: "kelompok", wilayah_kunci: "jawa", tarif: 30000, ongkir: 60000, dp_persen: null, dp_nominal: null,
  total: 1_000_000, kode: `PBP-TEST000${++n}`, batas_bayar: new Date(Date.now() + jam * 3_600_000).toISOString(), maks_menunggu: 2,
});
const buat = async (p) => (await db.query("select a_buat_transaksi($1::jsonb) r", [JSON.stringify(p)])).rows[0].r;

// 1. dua pembeli bersamaan untuk ular yang sama → hanya satu berhasil
const [a, b] = await Promise.all([buat(param(ular[0].id, "628111", "ipA")), buat(param(ular[0].id, "628222", "ipB"))]);
assert.equal([a, b].filter((x) => x.ok).length, 1, "tepat satu pembeli yang berhasil");
assert.equal([a, b].find((x) => !x.ok).galat, "tidak_tersedia");
console.log("OK dua pembeli bersamaan:", JSON.stringify([a.ok, b.ok]));

// 2. 20 pembeli paralel, satu ular
const rs = await Promise.all(Array.from({ length: 20 }, (_, i) => buat(param(ular[1].id, `6287${i}`, `ip${i}`))));
assert.equal(rs.filter((x) => x.ok).length, 1);
console.log("OK 20 paralel → 1 berhasil");

// 3. anti-iseng: 2 per HP, ke-3 ditolak; per IP juga
assert.ok((await buat(param(ular[2].id, "628333", "ipC"))).ok);
assert.ok((await buat(param(ular[3].id, "628333", "ipD"))).ok);
assert.equal((await buat(param(ular[4].id, "628333", "ipE"))).galat, "batas_iseng");
assert.equal((await buat(param(ular[4].id, "628444", "ipC"))).ok, true);  // ipC baru 1 tadi (ular[2]) + ini = 2
assert.equal((await buat(param(ular[4].id, "628555", "ipC"))).galat, "tidak_tersedia"); // ular[4] sudah terkunci
console.log("OK anti-iseng per HP dan per IP");

// 4. kedaluwarsa melepas ular
await db.exec(`update orders set batas_bayar = now() - interval '1 minute' where snake_id = '${ular[0].id}'`);
const c = await buat(param(ular[0].id, "628666", "ipF"));
assert.ok(c.ok, "ular kembali bisa dipesan setelah batas lewat");
const st = (await db.query(`select status, count(*)::int n from orders where snake_id='${ular[0].id}' group by status`)).rows.sort((x, y) => x.status.localeCompare(y.status));
assert.deepEqual(st.map((r) => r.status), ["kedaluwarsa", "menunggu_pembayaran"]);
console.log("OK kedaluwarsa melepas ular, event:", (await db.query("select count(*)::int n from order_events where jenis='kedaluwarsa'")).rows[0].n);

// 5. tipe vs status dasar: PO hanya untuk ular PO, order tidak untuk ular PO
assert.equal((await buat(param(ular[0].id, "628777", "ipG", "po"))).galat, "tidak_tersedia");
assert.equal((await buat(param(po.id, "628777", "ipG", "order"))).galat, "tidak_tersedia");
assert.ok((await buat(param(po.id, "628777", "ipG", "po"))).ok);
// 6. ular tersembunyi / tidak ada
assert.equal((await buat(param("00000000-0000-0000-0000-000000000000", "628888", "ipH"))).galat, "tidak_ada");

// 7. anon tidak boleh memanggil RPC
await db.exec("set role anon");
let ditolak = false;
try { await db.query("select a_buat_transaksi('{}'::jsonb)"); } catch { ditolak = true; }
await db.exec("reset role");
assert.ok(ditolak, "anon tidak boleh memanggil RPC");
console.log("OK RPC tertutup untuk anon");
