// Menggabung berkas migrasi jadi satu SQL untuk ditempel di Supabase SQL Editor (atau dikirim lewat MCP apply_migration).
// Pakai: node scripts/gabung-migrasi.mjs [nomor-awal]   → .data/semua-migrasi.sql
// Contoh: node scripts/gabung-migrasi.mjs 0031   (hanya migrasi baru sejak 0031)
// Catatan: migrasi yang isinya data besar (0022 gen, 0030 konten) TIDAK perlu ditempel; datanya dikirim oleh
// `node --env-file=.env.local scripts/isi-data-supabase.mjs`. Bagian DDL-nya (kolom/indeks) tetap harus dijalankan.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
const dari = process.argv[2] ?? "0000";
const files = readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql") && f.slice(0, 4) >= dari).sort();
mkdirSync(".data", { recursive: true });
writeFileSync(".data/semua-migrasi.sql", files.map((f) => `-- === ${f} ===\n${readFileSync(`supabase/migrations/${f}`, "utf8")}`).join("\n"));
console.log(`${files.length} berkas → .data/semua-migrasi.sql\n${files.join("\n")}`);
