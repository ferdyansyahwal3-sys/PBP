// Tes mesin keuangan (PRD §5.9). Jalankan: node --test scripts/uji/keuangan.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { hitungOmzetBulan, bulanWIB, entriLaba, entriKas, labaRugi, periodeDari, bulanDalam, csv } from "../../lib/hitung/keuangan.ts";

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

const t = (x) => ({ status: "acc", nominal: 50_000, dikonfirmasi_pada: "2026-12-04T05:00:00Z", rekening_tujuan: "BCA", ...x });

test("ongkir tambahan yang di-acc = ongkir ditagih; belum di-acc diabaikan", () => {
  const m = { order: o({}), payments: [p({})], tambahan: [t({}), t({ status: "menunggu_konfirmasi", nominal: 9 })] };
  assert.deepEqual(hitungOmzetBulan([m], "2026-12"), { kotor: 1_050_000, bersih: 900_000 });
  assert.equal(hitungOmzetBulan([{ ...m, order: o({ ongkir_aktual: 130_000 }) }], "2026-12").bersih, 920_000);
});
test("order lunas lalu dibatalkan bukan omzet", () => {
  assert.deepEqual(hitungOmzetBulan([{ order: o({ status: "batal" }), payments: [p({})], batalPada: "2026-12-04T00:00:00Z" }], "2026-12"), { kotor: 0, bersih: 0 });
});
test("laba rugi bertingkat: HPP, beban per kategori, margin", () => {
  const m = { order: o({ tipe: "booking", biaya_makan: 30_000, total: 1_030_000, ongkir_aktual: 80_000 }), payments: [p({ jenis: "pelunasan" })], modal: 400_000 };
  const r = labaRugi(entriLaba(m), [{ tanggal: "2026-12-10", kategori_id: "a", nominal: 50_000 }, { tanggal: "2026-11-10", kategori_id: "a", nominal: 999 }], "2026-12-01", "2026-12-31");
  assert.deepEqual([r.penjualan, r.makan, r.ongkir, r.kotor, r.ongkirAktual, r.bersih, r.hpp, r.labaKotor, r.totalBeban, r.labaBersih], [900_000, 30_000, 100_000, 1_030_000, 80_000, 950_000, 400_000, 550_000, 50_000, 500_000]);
  assert.equal(r.margin, 500_000 / 950_000);
});
test("retur: transaksi rugi sebesar modal + ongkir aktual", () => {
  const m = { order: o({ status: "retur", retur_pada: "2026-12-20T00:00:00Z", ongkir_aktual: 80_000 }), payments: [p({})], modal: 400_000 };
  assert.equal(labaRugi(entriLaba(m), [], "2026-12-01", "2026-12-31").labaBersih, -480_000);
});
test("arus kas: masuk, refund, ongkir aktual", () => {
  const k = entriKas({ order: o({ status: "retur", ongkir_aktual: 80_000, refund_nominal: 1_000_000, refund_pada: "2026-12-21T00:00:00Z" }), payments: [p({ rekening_tujuan: "BCA" })], tambahan: [t({})], kirimPada: "2026-12-05T00:00:00Z" });
  assert.equal(k.reduce((a, x) => a + x.nilai, 0), 1_000_000 + 50_000 - 1_000_000 - 80_000);
  assert.equal(k.length, 4);
});
test("periode: 3 bulan, bulan lalu lintas tahun, pilih tanggal", () => {
  const kini = new Date("2027-01-15T00:00:00Z");
  assert.deepEqual(periodeDari({ periode: "bulan-lalu" }, kini), { kode: "bulan-lalu", dari: "2026-12-01", sampai: "2026-12-31", dariLalu: "2026-11-01", sampaiLalu: "2026-11-30" });
  assert.deepEqual(periodeDari({ periode: "3" }, kini), { kode: "3", dari: "2026-11-01", sampai: "2027-01-31", dariLalu: "2026-08-01", sampaiLalu: "2026-10-31" });
  assert.deepEqual(periodeDari({ periode: "tanggal", dari: "2026-12-11", sampai: "2026-12-01" }, kini), { kode: "tanggal", dari: "2026-12-01", sampai: "2026-12-11", dariLalu: "2026-11-20", sampaiLalu: "2026-11-30" });
  assert.equal(periodeDari({ periode: "tanggal", dari: "2026-02-31", sampai: "x" }, kini).kode, "bulan-ini");
  assert.deepEqual(bulanDalam("2026-12-01", "2027-01-31", 3), ["2026-11", "2026-12", "2027-01"]);
});
test("CSV: rumus Excel dimatikan, angka minus tetap angka", () => {
  assert.equal(csv([["=1+1", -5, 'a,"b"']]), "\ufeff'=1+1,-5,\"a,\"\"b\"\"\"");
});
