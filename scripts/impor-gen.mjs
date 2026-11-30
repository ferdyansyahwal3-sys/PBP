// Impor aset/data/ball-python-genes.json → lib/gen/data/genes.json (data ternormalisasi untuk kalkulator)
// + supabase/migrations/0022_gen_seed.sql. Jalankan: node scripts/impor-gen.mjs
// Aturan: tidak ada gen/efek yang dikarang; yang tidak diketahui tetap null / "tidak diketahui".
import { readFileSync, writeFileSync } from "node:fs";

const mentah = JSON.parse(readFileSync("aset/data/ball-python-genes.json", "utf8"));
const ringkas = mentah.ringkasan_data_tidak_pasti ?? [];

const slug = (s) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const tidakTahu = (v) => v == null || /^tidak (ada data|diketahui)$/i.test(String(v).trim());

// alias = daftar_sama_morph yang menunjuk ke nama yang MEMANG ada sebagai gen (Butter → Lesser).
const namaGen = new Set(mentah.genes.map((g) => g.gen));
const sama = mentah.daftar_sama_morph;
const samaDengan = (nama) => (sama[nama] && namaGen.has(sama[nama]) ? sama[nama] : null);
const aliasDari = (nama) => Object.entries(sama).filter(([, v]) => v === nama).map(([k]) => k);

// kompleks → lokus
const kompleksDari = (g) => g.kompleks ?? null;

// konflik antarsumber: ambil kalimat aslinya dari ringkasan_data_tidak_pasti
const polaKonflik = {
  Spider: /^Konflik: Spider/, Pinstripe: /^Konflik: Pinstripe/, Mojave: /^Konflik: Super Mojave/,
  "Hidden Gene Woma": /^Konflik: HGW/, Enchi: /^Konflik: Enchi/, Woma: /^Konflik: Super Woma/,
  Butter: /^Butter =/, "Caramel Albino": /^Caramel Albino:/,
};
const konflikDari = (nama) => (polaKonflik[nama] ? ringkas.filter((t) => polaKonflik[nama].test(t)) : []);

// nama bentuk super dari teks super_form (dipisah dari catatan dalam kurung). Hanya merapikan teks sumber.
const SUPER_MANUAL = {
  Lesser: { nama: "Blue Eyed Leucistic (BEL)", catatan: "Lesser × Lesser" },
  Butter: { nama: "Blue Eyed Leucistic (BEL)", catatan: "Butter × Butter (Butter dicatat sama dengan Lesser, tapi ada konflik sumber)" },
  Mojave: { nama: "Blue Eyed Leucistic (BEL)", catatan: "MorphMarket: Mojave × Mojave = BEL. Forum: Super Mojave berkepala abu, beda dari BEL putih (sumber saling bertentangan)", belumPasti: true },
};
function bentukSuper(g) {
  const t = g.super_form;
  if (SUPER_MANUAL[g.gen]) return { ...SUPER_MANUAL[g.gen], sama: false };
  if (tidakTahu(t)) return { nama: null, catatan: null, sama: false };
  if (/^visual/i.test(t)) return { nama: null, catatan: null, sama: false }; // resesif: bentuk visual = dua salinan
  if (/^tidak beda visual/i.test(t)) return { nama: null, catatan: t, sama: true };
  const m = t.match(/^(.*?)\s*\((.*)\)\s*$/);
  return m ? { nama: m[1].trim(), catatan: m[2].trim(), sama: false } : { nama: t.trim(), catatan: null, sama: false };
}

const genes = mentah.genes.map((g) => {
  const sp = bentukSuper(g);
  const lokus = kompleksDari(g) ?? g.gen;
  return {
    id: slug(g.gen),
    nama: g.gen,
    alias: [...new Set([...(g.alias ? g.alias.split(",").map((s) => s.replace(/\(.*\)/, "").trim()).filter(Boolean) : []), ...aliasDari(g.gen)])],
    tipe: g.tipe,
    tipeStatus: g.tipe_status,
    tipePasti: g.tipe !== "tidak diketahui" && g.tipe !== "other",
    kompleks: kompleksDari(g),
    lokus,
    samaDengan: samaDengan(g.gen),
    allelic: g.allelic_dengan ?? [],
    superNama: sp.nama,
    superCatatan: sp.catatan,
    superSamaVisual: sp.sama,
    superBelumPasti: Boolean(sp.belumPasti),
    lethal: g.lethal === true ? true : g.lethal === false ? false : null,
    masalahKesehatan: tidakTahu(g.masalah_kesehatan) ? null : g.masalah_kesehatan,
    ciriVisual: g.ciri_visual ?? null,
    catatan: g.catatan ?? null,
    konflik: konflikDari(g.gen),
    catatanRisiko: null,
    statusData: g.status_data === "ok" ? "ok" : "cek",
    sumber: g.sumber ?? [],
  };
});

// ---- aturan pasangan: kombinasi allelic + letal/berbahaya --------------------------------------------
const aturan = [];
const idxGen = new Map(genes.map((g) => [g.nama, g]));
const kanon = (n) => idxGen.get(n)?.samaDengan ?? n;
const cek = (n) => { if (!idxGen.has(n)) throw new Error(`Gen tidak dikenal di aturan: ${n}`); return kanon(n); };
const alias2 = { HGW: "Hidden Gene Woma", "Hidden Gene Woma (Pearl)": "Hidden Gene Woma" };
const nm = (s) => cek(alias2[s.trim()] ?? s.trim());

function tambah(a, b, f) {
  const k = [a, b].sort().join("|");
  let r = aturan.find((x) => [x.a, x.b].sort().join("|") === k);
  if (!r) { r = { a, b, nama: null, risiko: null, catatan: null, sumber: [] }; aturan.push(r); }
  Object.assign(r, f, { sumber: [...new Set([...r.sumber, ...(f.sumber ?? [])])] });
}

// risiko → aturan (kunci = genotipe anak). Semua baris harus terurai; bila tidak, skrip berhenti.
const tingkatDari = (efek) => (/^letal/i.test(efek) ? "letal" : /wobble berat|neurologis berat|sulit menetas/i.test(efek) ? "berat" : "sedang");
for (const r of mentah.kombinasi_letal_atau_berbahaya) {
  const efek = r.efek;
  const risiko = { tingkat: tingkatDari(efek), efek, belumPasti: /sebagian forum|satu postingan|belum dipastikan|biasanya|tumblr/i.test(efek), sumber: r.sumber };
  const kunci = r.gen;
  const pasang = [];
  if (kunci.includes(" × ")) { const [x, y] = kunci.split(" × "); pasang.push([nm(x), nm(y)]); }
  else if (/^Super .+ \/ Super .+$/.test(kunci)) kunci.split(" / ").forEach((s) => { const n = nm(s.replace(/^Super /, "")); pasang.push([n, n]); });
  else if (/^Super /.test(kunci)) { const n = nm(kunci.replace(/^Super /, "")); pasang.push([n, n]); }
  else { const n = nm(kunci); pasang.push([n, n]); } // gen tunggal (Caramel Albino, Desert): berlaku pada bentuk visual
  for (const [a, b] of pasang) {
    // Desert: tipe pewarisan tidak diketahui → tidak bisa dihitung; risikonya hanya jadi catatan gen
    if (!idxGen.get(a).tipePasti) { idxGen.get(a).catatanRisiko = risiko.efek; continue; }
    tambah(a, b, { risiko });
  }
}

// kombinasi allelic → nama visual (nama anak). Diurai ke pasangan alel; baris tak terurai berhenti.
const kombinasi = [
  ["Lesser", "Mojave", "Blue Eyed Leucistic (BEL)", 0], ["Lesser", "Mystic", "Blue Eyed Leucistic (BEL)", 0],
  ["Lesser", "Phantom", "Karma (BEL putih)", 3], ["Lesser", "Russo", "Blue Eyed Leucistic (BEL)", 0], ["Lesser", "Mocha", "Blue Eyed Leucistic (BEL)", 0],
  ["Mojave", "Mystic", "Mystic Potion (bukan BEL)", 1], ["Mojave", "Special", "Crystal", 2],
  ["Fire", "Vanilla", "Black Eyed Leucistic", 5], ["Fire", "Sulfur", "Black Eyed Leucistic", 5], ["Fire", "Flame", "Black Eyed Leucistic", 5],
  ["Yellow Belly", "Spark", "Puma", 6], ["Yellow Belly", "Specter", "Super Stripe", 7], ["Yellow Belly", "Gravel", "Highway", 8],
  ["Albino", "Candy", "Albino/Candy (visual, bukan normal)", 10],
];
// Angka terakhir = indeks baris di kombinasi_allelic_diketahui (sumber & catatan diambil dari baris itu).
// Baris 0 menyebut Lesser × Phantom = BEL, tetapi baris 3 (Phantom × Lesser = Karma) lebih spesifik, dipakai.
// Yellow Belly × Yellow Belly (Ivory) dan Fire × Fire (BEL mata hitam) = homozigot → sudah dari superNama.
for (const [a, b, nama, i] of kombinasi) {
  const src = mentah.kombinasi_allelic_diketahui[i];
  if (!src) throw new Error(`Indeks kombinasi salah: ${a}×${b}`);
  const A = cek(a), B = cek(b);
  tambah(A, B, { nama, catatan: src.catatan ?? null, sumber: [src.sumber] });
}
// Super Mojave / Lesser × Mojave dst.: nama BEL di baris 4 sudah tercakup (Mojave×Mojave = homozigot, lihat SUPER_MANUAL).

const keluar = {
  versi: mentah.catatan ? "ball-python-genes · 78 gen" : "ball-python-genes",
  genes,
  aturan,
  catatanUmum: ringkas,
};
writeFileSync("lib/gen/data/genes.json", JSON.stringify(keluar, null, 1));

// ---- SQL seed (0022) --------------------------------------------------------------------------------
const q = (s) => (s == null ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const arr = (a) => (a.length ? `array[${a.map(q).join(",")}]::text[]` : "'{}'::text[]");
const js = (o) => `${q(JSON.stringify(o))}::jsonb`;
let sql = `-- PBP · kelompok B (kalkulator gen) · seed dataset gen. DIBUAT oleh scripts/impor-gen.mjs dari aset/data/ball-python-genes.json — jangan sunting tangan.\n`;
sql += `-- Nilai yang tidak diketahui di sumber tetap null / 'tidak diketahui' (tidak dikarang).\n`;
sql += `insert into genes (nama, tipe_pewarisan, kompleks_alel, super_form, lethal, catatan_risiko, sumber, alias, tipe_status, tipe_pasti, lokus, sama_dengan, allelic, super_nama, super_catatan, super_sama_visual, super_belum_pasti, lethal_info, masalah_kesehatan, ciri_visual, catatan, konflik, status_data, sumber_list) values\n`;
sql += genes.map((g) => {
  const risikoGen = g.catatanRisiko;
  return `(${[q(g.nama), q(g.tipe), q(g.kompleks), q(g.superNama), g.lethal === true ? "true" : "false", q(risikoGen ?? g.masalahKesehatan), q(g.sumber.join(" ")), arr(g.alias), q(g.tipeStatus), g.tipePasti, q(g.lokus), q(g.samaDengan), arr(g.allelic), q(g.superNama), q(g.superCatatan), g.superSamaVisual, g.superBelumPasti, q(g.lethal === true ? "ya" : g.lethal === false ? "tidak" : "tidak diketahui"), q(g.masalahKesehatan), q(g.ciriVisual), q(g.catatan), arr(g.konflik), q(g.statusData), js(g.sumber)].join(", ")})`;
}).join(",\n");
sql += `\non conflict (nama) do nothing;\n\n`;
for (const r of aturan) {
  const hasil = { nama: r.nama, risiko: r.risiko, sumber: r.sumber };
  sql += `insert into pairing_rules (gen_a, gen_b, hasil, catatan) select a.id, b.id, ${js(hasil)}, ${q(r.catatan)} from genes a, genes b where a.nama = ${q(r.a)} and b.nama = ${q(r.b)};\n`;
}
writeFileSync("supabase/migrations/0022_gen_seed.sql", sql);
console.log(`gen: ${genes.length} · aturan: ${aturan.length} (nama: ${aturan.filter((a) => a.nama).length}, risiko: ${aturan.filter((a) => a.risiko).length}) · tipe tidak pasti: ${genes.filter((g) => !g.tipePasti).length}`);
