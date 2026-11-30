// Uji mesin hitung kalkulator gen. Jalankan: node --test scripts/uji/gen.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { hitungAnak, bentukTersedia } from "../../lib/gen/hitung.ts";

const data = JSON.parse(readFileSync("lib/gen/data/genes.json", "utf8"));
const P = (gen, bentuk = "visual") => ({ gen, bentuk });
const peta = (r, mode = "detail") => Object.fromEntries(r[mode].map((b) => [b.nama, Math.round(b.peluang * 1e6) / 1e6]));
const jumlah = (r, mode = "detail") => r[mode].reduce((s, b) => s + b.peluang, 0);
const ok = (r) => { assert.equal(r.ok, true, r.pesan); return r; };

test("ko-dominan: Pastel × Normal", () => {
  const r = ok(hitungAnak(data, [P("Pastel")], []));
  assert.deepEqual(peta(r), { Pastel: 0.5, Normal: 0.5 });
});
test("ko-dominan: Pastel × Pastel memunculkan Super Pastel", () => {
  const r = ok(hitungAnak(data, [P("Pastel")], [P("Pastel")]));
  assert.deepEqual(peta(r), { "Super Pastel": 0.25, Pastel: 0.5, Normal: 0.25 });
});
test("ko-dominan: Super Pastel × Normal = 100% Pastel", () => {
  assert.deepEqual(peta(ok(hitungAnak(data, [P("Pastel", "super")], []))), { Pastel: 1 });
});
test("dominan: Pinstripe × Pinstripe (homozigot tampak sama)", () => {
  assert.deepEqual(peta(ok(hitungAnak(data, [P("Pinstripe")], [P("Pinstripe")]))), { Pinstripe: 0.75, Normal: 0.25 });
});
test("dominan tanpa data homozigot (Web) ditandai belum pasti", () => {
  const r = ok(hitungAnak(data, [P("Web")], [P("Web")]));
  const hom = r.detail.find((b) => b.nama === "Web homozigot");
  assert.ok(hom && hom.peluang === 0.25 && hom.belumPasti.length === 1);
});
test("resesif: het × het (detail dan tampilan luar)", () => {
  const r = ok(hitungAnak(data, [P("Piebald", "het")], [P("Piebald", "het")]));
  assert.deepEqual(peta(r), { Piebald: 0.25, "het Piebald": 0.5, Normal: 0.25 });
  assert.deepEqual(peta(r, "tampilan"), { Piebald: 0.25, "66% pos het Piebald": 0.75 });
});
test("resesif: visual × Normal = 100% het", () => {
  assert.deepEqual(peta(ok(hitungAnak(data, [P("Piebald")], []))), { "het Piebald": 1 });
});
test("resesif: visual × het = 50% visual", () => {
  assert.deepEqual(peta(ok(hitungAnak(data, [P("Piebald")], [P("Piebald", "het")]))), { Piebald: 0.5, "het Piebald": 0.5 });
});
test("pos het 66% × Normal = 33,3% het", () => {
  const r = ok(hitungAnak(data, [P("Piebald", "pos66")], []));
  const m = peta(r);
  assert.equal(m["het Piebald"], 0.333333);
  assert.equal(m.Normal, 0.666667);
});
test("pos het 50% × pos het 50%: visual 6,25%", () => {
  const r = ok(hitungAnak(data, [P("Piebald", "pos50")], [P("Piebald", "pos50")]));
  assert.equal(peta(r).Piebald, 0.0625);
  assert.ok(Math.abs(jumlah(r) - 1) < 1e-9);
});
test("alel kompleks: Lesser × Mojave → anak BEL (kompleks BEL)", () => {
  const r = ok(hitungAnak(data, [P("Lesser")], [P("Mojave")]));
  assert.deepEqual(peta(r), { "Blue Eyed Leucistic (BEL)": 0.25, Lesser: 0.25, Mojave: 0.25, Normal: 0.25 });
});
test("alel kompleks: Mojave × Mystic, Mystic tipe belum diketahui → tidak dihitung", () => {
  const r = ok(hitungAnak(data, [P("Mojave")], [P("Mystic")]));
  // Mystic tipe belum diketahui → tidak dihitung
  assert.equal(r.tidakDihitung.length, 1);
});
test("alel kompleks: Mojave × Special = Crystal", () => {
  assert.equal(peta(ok(hitungAnak(data, [P("Mojave")], [P("Special")]))).Crystal, 0.25);
});
test("alel kompleks: Lesser + Mojave pada satu induk (genotipe Lesser/Mojave)", () => {
  const r = ok(hitungAnak(data, [P("Lesser"), P("Mojave")], []));
  assert.deepEqual(peta(r), { Lesser: 0.5, Mojave: 0.5 });
});
test("alel kompleks: tiga alel di satu lokus ditolak", () => {
  const r = hitungAnak(data, [P("Albino"), P("Candy", "het")], []);
  assert.equal(r.ok, false);
});
test("alel kompleks resesif: Albino het × Candy het → kombinasi visual 25%", () => {
  const r = ok(hitungAnak(data, [P("Albino", "het")], [P("Candy", "het")]));
  assert.equal(peta(r)["Albino/Candy (visual, bukan normal)"], 0.25);
});
test("Butter dihitung sebagai Lesser (alias): Butter × Lesser → BEL 25% + risiko mata menonjol", () => {
  const r = ok(hitungAnak(data, [P("Butter")], [P("Lesser")]));
  const bel = r.detail.find((b) => b.nama === "Blue Eyed Leucistic (BEL)");
  assert.equal(bel.peluang, 0.25);
  assert.ok(bel.risiko.length === 1 && /bug eyes/i.test(bel.risiko[0].efek));
});
test("super form letal: Spider × Spider", () => {
  const r = ok(hitungAnak(data, [P("Spider")], [P("Spider")]));
  const s = r.detail.find((b) => b.nama === "Super Spider");
  assert.equal(s.peluang, 0.25);
  assert.equal(s.risiko[0].tingkat, "letal");
  assert.equal(r.peluangLetal, 0.25);
});
test("kombinasi letal antar-alel: Champagne × Spider", () => {
  const r = ok(hitungAnak(data, [P("Champagne")], [P("Spider")]));
  const k = r.detail.filter((b) => b.risiko.some((x) => x.tingkat === "letal"));
  assert.equal(k.length, 1);
  assert.equal(k[0].peluang, 0.25);
});
test("super form tidak tercatat: nama Super X + ditandai belum pasti", () => {
  const r = ok(hitungAnak(data, [P("Gravel")], [P("Gravel")]));
  const s = r.detail.find((b) => b.nama === "Super Gravel");
  assert.ok(s && s.belumPasti.length === 1);
});
test("gen tipe tidak diketahui TIDAK dihitung dan dilaporkan", () => {
  const r = ok(hitungAnak(data, [P("Pastel"), P("Cryptic")], [P("Pastel")]));
  assert.equal(r.tidakDihitung.length, 1);
  assert.equal(r.tidakDihitung[0].gen, "Cryptic");
  assert.deepEqual(peta(r), { "Super Pastel": 0.25, Pastel: 0.5, Normal: 0.25 });
});
test("hanya gen belum pasti → ditolak (tidak menebak)", () => {
  assert.equal(hitungAnak(data, [P("Calico")], [P("Desert")]).ok, false);
});
test("bentuk yang tidak berlaku ditolak (het untuk ko-dominan)", () => {
  assert.equal(hitungAnak(data, [P("Pastel", "het")], []).ok, false);
});
test("beberapa lokus dikalikan: Pastel × Pastel dan Piebald het × het", () => {
  const r = ok(hitungAnak(data, [P("Pastel"), P("Piebald", "het")], [P("Pastel"), P("Piebald", "het")]));
  assert.equal(r.detail.length, 9);
  assert.equal(peta(r)["Pastel Piebald"], 0.125);
  assert.ok(Math.abs(jumlah(r) - 1) < 1e-9 && Math.abs(jumlah(r, "tampilan") - 1) < 1e-9);
});
test("tanpa pilihan = Normal × Normal", () => {
  assert.deepEqual(peta(ok(hitungAnak(data, [], []))), { Normal: 1 });
});
test("properti: semua gen pasti × semua bentuk × (Normal | dirinya) menjumlah 100% dan tidak error", () => {
  let n = 0;
  for (const g of data.genes.filter((x) => x.tipePasti)) {
    for (const b of bentukTersedia(g)) {
      for (const lawan of [[], [P(g.nama, b)], [P(g.nama, "visual")]]) {
        const r = hitungAnak(data, [P(g.nama, b)], lawan);
        assert.equal(r.ok, true, `${g.nama} ${b}: ${r.pesan}`);
        assert.ok(Math.abs(jumlah(r) - 1) < 1e-9, `${g.nama} ${b} detail`);
        assert.ok(Math.abs(jumlah(r, "tampilan") - 1) < 1e-9, `${g.nama} ${b} tampilan`);
        n++;
      }
    }
  }
  assert.ok(n > 100);
});
