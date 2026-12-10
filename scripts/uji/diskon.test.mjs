import test from "node:test";
import assert from "node:assert/strict";
import { cekDiskon, hariWIB, rapikanKode, statusDiskon } from "../../lib/hitung/diskon.ts";

const k = { id: "1", kode: "HEMAT", potongan: 100_000, mulai: "2026-12-10", selesai: "2026-12-12", kuota: 2, aktif: true, dibuat_pada: "" };

test("kode dirapikan dan tanggal memakai WIB", () => {
  assert.equal(rapikanKode("  hemat 12 "), "HEMAT12");
  assert.equal(hariWIB(new Date("2026-12-10T18:00:00Z")), "2026-12-11");
});

test("masa berlaku (mulai dan selesai ikut), kuota, dan saklar", () => {
  assert.equal(statusDiskon(k, 0, "2026-12-09"), "terjadwal");
  assert.equal(statusDiskon(k, 0, "2026-12-10"), "aktif");
  assert.equal(statusDiskon(k, 1, "2026-12-12"), "aktif");
  assert.equal(statusDiskon(k, 0, "2026-12-13"), "berakhir");
  assert.equal(statusDiskon(k, 2, "2026-12-11"), "habis");
  assert.equal(statusDiskon({ ...k, aktif: false }, 0, "2026-12-11"), "nonaktif");
});

test("potongan harus lebih kecil dari harga ular", () => {
  assert.deepEqual(cekDiskon(k, 0, 500_000, "2026-12-11"), { ok: true, potongan: 100_000 });
  assert.equal(cekDiskon(k, 0, 100_000, "2026-12-11").ok, false);
  assert.equal(cekDiskon(null, 0, 500_000).ok, false);
});
