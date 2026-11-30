// Membuat supabase/seed_demo.sql dari supabase/demo-snakes.json (data palsu, hanya untuk demo).
import { readFileSync, writeFileSync } from "node:fs";
const d = JSON.parse(readFileSync("supabase/demo-snakes.json", "utf8"));
const q = (x) => (x === null || x === undefined ? "null" : "'" + String(x).replace(/'/g, "''") + "'");
const rows = [], med = [];
d.forEach((s, i) => {
  const id = `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`;
  rows.push(`  (${q(id)},${q(s.slug)},${q(s.nama)},${q(s.morph)},${q(s.het_info)},${q(s.jenis_kelamin)},${q(s.usia)},${s.berat_gram},${s.harga},'${s.status_dasar}',${s.tampil},${s.unggulan_urutan ?? "null"},${q(s.po_estimasi)},${q(s.asal)},${q(s.garansi)},${q(s.status_makan)},${q(s.deskripsi)},now() - interval '${s.dibuat_hari_lalu} days')`);
  s.media.forEach((u, n) => med.push(`  (${q(id)},'foto',${q(u)},${n})`));
});
writeFileSync("supabase/seed_demo.sql",
`-- DEMO SAJA (data palsu + foto Wikimedia di public/mock/foto). WAJIB dibuang sebelum tayang (lihat _state.md).
-- Jalankan setelah 0004_seed.sql. Dihasilkan oleh scripts/gen-demo-sql.mjs dari supabase/demo-snakes.json.
insert into snakes (id,slug,nama,morph,het_info,jenis_kelamin,usia,berat_gram,harga,status_dasar,tampil,unggulan_urutan,po_estimasi,asal,garansi,status_makan,deskripsi,dibuat_pada) values
${rows.join(",\n")}
on conflict (id) do nothing;

insert into snake_media (snake_id,tipe,url,urutan) values
${med.join(",\n")};

-- Hapus demo: delete from snakes where id::text like '00000000-0000-4000-8000-%';
`);
