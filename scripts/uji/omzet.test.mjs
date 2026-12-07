// Tes omzet bulanan (PRD §5.9). Jalankan: node --test scripts/uji/omzet.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { hitungOmzetBulan, bulanWIB } from "../../lib/hitung/omzet.ts";

const o = (x) => ({ tipe: "order", status: "selesai", total: 1_000_000, ongkir: 100_000, ongkir_aktual: null, retur_pada: null, booking_batas: null, ...x });
const p = (x) => ({ status: "acc", jenis: "penuh", nominal: 1_000_000, dikonfirmasi_pada: "2026-12-03T05:00:00Z", ...x });

test("bulan WIB: 31 Des 18.00 UTC sudah Januari", () => assert.equal(bulanWIB("2026-12-31T18:00:00Z"), "2027-01"));
test("order lunas: bersih = total − ongkir ditagih bila aktual kosong", () => {
  assert.deepEqual(hitungOmzetBulan([{ order: o({}), payments: [p({})] }], "2026-12"), { kotor: 1_000_000, bersih: 900_000 });
});
test("ongkir aktual dipakai bila ada", () => {
  assert.equal(hitungOmzetBulan([{ order: o({ ongkir_aktual: 80_000 }), payments: [p({})] }], "2026-12").bersih, 920_000);
});
test("bulan lain tidak dihitung; DP belum lunas bukan omzet", () => {
  assert.equal(hitungOmzetBulan([{ order: o({}), payments: [p({})] }], "2026-11").kotor, 0);
  assert.equal(hitungOmzetBulan([{ order: o({ tipe: "booking", status: "dibayar" }), payments: [p({ jenis: "dp", nominal: 500_000 })] }], "2026-12").kotor, 0);
});
test("DP booking hangus diakui pada tanggal kedaluwarsa", () => {
  const b = o({ tipe: "booking", status: "kedaluwarsa", booking_batas: "2026-12-05T00:00:00Z" });
  assert.deepEqual(hitungOmzetBulan([{ order: b, payments: [p({ jenis: "dp", nominal: 500_000 })] }], "2026-12"), { kotor: 500_000, bersih: 500_000 });
});
test("retur: pendapatan dibatalkan di bulan retur, ongkir aktual tetap beban", () => {
  const r = o({ status: "retur", retur_pada: "2027-01-10T00:00:00Z", ongkir_aktual: 80_000 });
  const ps = [p({})];
  assert.equal(hitungOmzetBulan([{ order: r, payments: ps }], "2027-01").bersih, -1_000_000);
  const net = hitungOmzetBulan([{ order: r, payments: ps }], "2026-12").bersih + hitungOmzetBulan([{ order: r, payments: ps }], "2027-01").bersih;
  assert.equal(net, -80_000);
});
