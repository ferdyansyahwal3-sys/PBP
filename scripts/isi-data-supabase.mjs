// Mengisi DATA seed (gen, aturan pasangan, konten awal, FAQ) ke project Supabase nyata lewat REST + service role.
// Aman diulang: gen di-upsert per nama, aturan pasangan diganti utuh, konten tidak menimpa suntingan admin,
// FAQ/testimoni hanya diisi bila masih kosong.
// Kenapa bukan SQL langsung: tidak ada koneksi Postgres dari mesin dev; DDL (0001-0004, 0020, 0021, indeks 0030)
// dijalankan lewat SQL Editor / MCP, sedangkan data besar (0022, 0030) dihitung lokal di PGlite lalu dikirim lewat REST.
//
// Pakai: node --env-file=.env.local scripts/isi-data-supabase.mjs
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL_ || !KEY) { console.error("Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local"); process.exit(1); }
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };

async function rest(path, { method = "GET", body, prefer } = {}) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, { method, headers: { ...H, ...(prefer ? { Prefer: prefer } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r.status === 204 ? null : r.json().catch(() => null);
}
const potong = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

// 1. Hitung data di PGlite dari berkas migrasi (sumber kebenaran tetap berkas .sql)
const db = new PGlite();
await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin; create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;`);
await db.exec(readFileSync("scripts/stub-auth.sql", "utf8"));
for (const f of readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql")).sort())
  await db.exec(readFileSync(`supabase/migrations/${f}`, "utf8"));

// 2. Gen (kolom id dibuang; id remote dibuat server)
const genes = (await db.query("select * from genes order by nama")).rows.map(({ id, ...r }) => r);
for (const bagian of potong(genes, 40)) await rest("genes?on_conflict=nama", { method: "POST", body: bagian, prefer: "resolution=merge-duplicates,return=minimal" });
console.log(`genes: ${genes.length} baris`);

// 3. Aturan pasangan: petakan nama gen → id remote, ganti utuh
const idDariNama = new Map((await rest("genes?select=id,nama")).map((g) => [g.nama, g.id]));
const aturan = (await db.query(`select a.nama an, b.nama bn, p.hasil, p.catatan from pairing_rules p join genes a on a.id=p.gen_a join genes b on b.id=p.gen_b`)).rows
  .map((r) => ({ gen_a: idDariNama.get(r.an), gen_b: idDariNama.get(r.bn), hasil: r.hasil, catatan: r.catatan }));
await rest("pairing_rules?id=not.is.null", { method: "DELETE", prefer: "return=minimal" });
for (const bagian of potong(aturan, 100)) await rest("pairing_rules", { method: "POST", body: bagian, prefer: "return=minimal" });
console.log(`pairing_rules: ${aturan.length} baris`);

// 4. Konten: tidak menimpa yang sudah ada
const konten = (await db.query("select kunci, isi from content")).rows;
await rest("content?on_conflict=kunci", { method: "POST", body: konten, prefer: "resolution=ignore-duplicates,return=minimal" });
console.log(`content: ${konten.map((k) => k.kunci).join(", ")}`);

// 5. FAQ & testimoni: hanya bila kosong
for (const t of ["faqs", "testimonials"]) {
  const ada = await rest(`${t}?select=id&limit=1`);
  const baris = (await db.query(`select * from ${t}`)).rows.map(({ id, ...r }) => r);
  if (!ada.length && baris.length) { await rest(t, { method: "POST", body: baris, prefer: "return=minimal" }); console.log(`${t}: ${baris.length} baris diisi`); }
  else console.log(`${t}: dilewati (${ada.length ? "sudah ada isi" : "seed kosong"})`);
}
