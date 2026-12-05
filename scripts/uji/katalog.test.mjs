// Tes unit filter katalog (rentang harga bebas, urutan). Jalankan: node --test scripts/uji/katalog.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// lib/*.ts mengimpor tanpa ekstensi (gaya bundler)
registerHooks({
  resolve(spec, ctx, next) {
    try { return next(spec, ctx); } catch (e) {
      if (spec.startsWith(".")) return next(spec + ".ts", ctx);
      throw e;
    }
  },
});
const { bakukanHarga, labelHarga, parseFilter, terapkanFilter, ke_query } = await import("../../lib/katalog.ts");

const u = (id, harga, kode = "ready", dibuat = id) => ({ id, nama: id, morph: "m", jenis_kelamin: "Jantan", harga, dibuat_pada: dibuat, status: { kode } });
const semua = [u("a", 500_000), u("b", 1_500_000), u("c", 3_500_000), u("d", 900_000, "sold")];
const ids = (sp) => terapkanFilter(semua, parseFilter(sp)).map((x) => x.id).join("");

test("harga bebas dibakukan", () => {
  assert.equal(bakukanHarga("750000-"), "750000-");
  assert.equal(bakukanHarga("-2000000"), "-2000000");
  assert.equal(bakukanHarga("3000000-1000000"), "1000000-3000000");
  assert.equal(bakukanHarga("007-"), "7-");
  for (const x of ["", "-", "abc", "1-2-3", "-5.5"]) assert.equal(bakukanHarga(x), "");
});
test("rentang harga: kedua batas ikut, sold tetap di akhir", () => {
  assert.equal(ids({ harga: "500000-1500000" }), "bad");
  assert.equal(ids({ harga: "1500001-" }), "c");
  assert.equal(ids({ harga: "-499999" }), "");
});
test("urut termurah/termahal", () => {
  assert.equal(ids({ urut: "termurah" }), "abcd");
  assert.equal(ids({ urut: "termahal" }), "cbad");
});
test("URL bolak-balik dan label", () => {
  assert.equal(ke_query(parseFilter({ harga: "750000-2000000", urut: "termurah" })), "?harga=750000-2000000&urut=termurah");
  assert.equal(labelHarga("750000-"), "Mulai Rp750.000");
});
