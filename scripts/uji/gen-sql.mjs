// Uji migrasi kelompok B (0020–0022) dari nol: jumlah gen/aturan, anon boleh baca, anon tidak boleh tulis.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
const dir = "supabase/migrations";
const db = new PGlite();
await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin; create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;`);
await db.exec(readFileSync("scripts/stub-auth.sql", "utf8"));
for (const f of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) await db.exec(readFileSync(`${dir}/${f}`, "utf8"));
const n = async (q) => (await db.query(q)).rows[0].n;
const data = JSON.parse(readFileSync("lib/gen/data/genes.json", "utf8"));
const cek = [];
const sama = (nama, a, b) => cek.push([nama, a === b, `${a} vs ${b}`]);
sama("jumlah gen", await n("select count(*)::int n from genes"), data.genes.length);
sama("jumlah aturan", await n("select count(*)::int n from pairing_rules"), data.aturan.length);
sama("gen tipe tidak pasti", await n("select count(*)::int n from genes where not tipe_pasti"), data.genes.filter((g) => !g.tipePasti).length);
sama("lethal ya = 3", await n("select count(*)::int n from genes where lethal_info='ya'"), 3);
await db.exec("set role anon");
sama("anon baca genes", await n("select count(*)::int n from genes"), data.genes.length);
sama("anon baca pairing_rules", await n("select count(*)::int n from pairing_rules"), data.aturan.length);
let tulis = "ditolak";
try { await db.exec("update genes set nama='x'"); const r = await db.query("select count(*)::int n from genes where nama='x'"); if (r.rows[0].n) tulis = "BOCOR"; } catch {}
try { await db.exec("insert into genes (nama, tipe_pewarisan) values ('z','dominant')"); tulis = "BOCOR"; } catch {}
sama("anon tidak bisa tulis", tulis, "ditolak");
let gagal = 0;
for (const [nama, ok, info] of cek) { console.log(`${ok ? "OK  " : "GAGAL"} ${nama} (${info})`); if (!ok) gagal++; }
process.exit(gagal ? 1 : 0);
