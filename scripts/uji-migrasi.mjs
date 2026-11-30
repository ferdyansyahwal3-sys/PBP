// Menjalankan migrasi dari nol dua kali (database baru tiap kali) memakai PGlite.
// Skema Supabase (auth/storage/role) ditiru seperlunya supaya RLS dan bucket bisa diuji.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
const dir = "supabase/migrations";
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const stub = `
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;`;
process.on("unhandledRejection",(e)=>{console.log("ERR:",String(e&&e.message).slice(0,300));process.exit(1)});
for (let putaran = 1; putaran <= 2; putaran++) {
  const db = new PGlite();
  await db.exec(stub);
  for (const f of files) await db.exec(readFileSync(`${dir}/${f}`, "utf8"));
  await db.exec(readFileSync("supabase/seed_demo.sql", "utf8"));
  const pub = await db.query("select count(*)::int n from snakes_public");
  const prov = await db.query("select count(*)::int n from regions");
  const buckets = await db.query("select count(*)::int n from storage.buckets");
  // RLS: anon tidak boleh baca orders / snakes; unggulan unik
  await db.exec("set role anon");
  let anonOrders = "ditolak", anonSnakes = "ditolak";
  try { await db.query("select * from orders"); anonOrders = "BOCOR"; } catch {}
  try { await db.query("select * from snakes"); anonSnakes = "BOCOR"; } catch {}
  const viaView = await db.query("select count(*)::int n from snakes_public where slug like 'butter-champagne-d%'");
  await db.exec("reset role");
  let unik = "ok";
  try { await db.exec("update snakes set unggulan_urutan=1 where slug='lavender-albino'"); unik = "GAGAL"; } catch {}
  console.log(`putaran ${putaran}: ular publik=${pub.rows[0].n} (14 total, 1 disembunyikan → 13), provinsi=${prov.rows[0].n}, bucket=${buckets.rows[0].n}, anon→orders ${anonOrders}, anon→snakes ${anonSnakes}, disembunyikan lewat view=${viaView.rows[0].n}, unggulan unik ${unik}`);
}
