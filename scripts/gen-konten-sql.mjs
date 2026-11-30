// Membuat supabase/migrations/0030_konten_seed.sql dari lib/repo/konten-seed.json (kelompok C).
import { readFileSync, writeFileSync } from "node:fs";
const seed = JSON.parse(readFileSync("lib/repo/konten-seed.json", "utf8"));
const q = (s) => "'" + String(s).replaceAll("'", "''") + "'";
const rows = seed.faqs.map((f, i) => `  (${q(f.pertanyaan)}, ${q(f.jawaban)}, ${q(f.kategori)}, ${f.tampil_beranda}, ${i + 1})`).join(",\n");
const sql = `-- Kelompok C (konten pembeli): isi awal FAQ + bab perawatan kosong. DIBUAT oleh scripts/gen-konten-sql.mjs dari lib/repo/konten-seed.json.
-- FAQ hanya mengulang aturan PRD §5.4–5.6 (nilai bawaan); perawatan = panduan umum awal (bisa diubah admin).
-- Tabel dasar (content, faqs, testimonials) + RLS baca anon sudah ada di 0001/0002.

create index if not exists faqs_urutan_idx on faqs (urutan);
create index if not exists testimonials_urutan_idx on testimonials (urutan) where tampil;

insert into content (kunci, isi) values ('merawat', ${q(JSON.stringify({ bab: seed.perawatan.bab }))}::jsonb) on conflict (kunci) do nothing;

insert into faqs (pertanyaan, jawaban, kategori, tampil_beranda, urutan)
select * from (values
${rows}
) as v(pertanyaan, jawaban, kategori, tampil_beranda, urutan)
where not exists (select 1 from faqs);
`;
writeFileSync("supabase/migrations/0030_konten_seed.sql", sql);
console.log("ok: 0030_konten_seed.sql");
