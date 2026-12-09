// Uji logika halaman admin Akun. node --test scripts/uji/akun-admin.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { cariAkun, jadiUrut, ringkasAkun, susunAlamat, urutkanAkun } from "../../lib/hitung/akun-admin.ts";

const SKRG = Date.parse("2026-12-09T12:00:00Z");
const a = (o) => ({ id: o.id, nama: "", email: "", hp: "", alamat: "", lewat: "email", dibuat_pada: "2026-01-01T00:00:00Z", masuk_terakhir: null, jumlahPesanan: 0, ...o });
const daftar = [
  a({ id: "1", nama: "Budi", email: "budi@x.id", hp: "0812-3456-7890", dibuat_pada: "2026-12-08T00:00:00Z", masuk_terakhir: "2026-12-09T08:00:00Z", jumlahPesanan: 2 }),
  a({ id: "2", nama: "Sari", email: "sari@x.id", dibuat_pada: "2026-11-01T00:00:00Z", masuk_terakhir: "2026-11-20T00:00:00Z" }),
  a({ id: "3", nama: "Dewi", email: "dewi@x.id", lewat: "google", dibuat_pada: "2026-12-05T00:00:00Z", jumlahPesanan: 5 }),
];

test("ringkasan: total, 7 hari terakhir, aktif 30 hari, punya pesanan", () => {
  assert.deepEqual(ringkasAkun(daftar, SKRG), { total: 3, mingguIni: 2, punyaPesanan: 2, aktif30Hari: 2 });
  assert.deepEqual(ringkasAkun([], SKRG), { total: 0, mingguIni: 0, punyaPesanan: 0, aktif30Hari: 0 });
});
test("cari: nama, email, nomor HP tanpa tanda; kosong = semua", () => {
  assert.deepEqual(cariAkun(daftar, "BUDI").map((x) => x.id), ["1"]);
  assert.deepEqual(cariAkun(daftar, "sari@").map((x) => x.id), ["2"]);
  assert.deepEqual(cariAkun(daftar, "0812 3456").map((x) => x.id), ["1"]);
  assert.equal(cariAkun(daftar, "  ").length, 3);
  assert.equal(cariAkun(daftar, "tidak-ada").length, 0);
});
test("urut: terbaru, terlama, terakhir masuk (yang belum pernah di akhir), pesanan terbanyak", () => {
  const id = (u) => urutkanAkun(daftar, u).map((x) => x.id).join();
  assert.equal(id("terbaru"), "1,3,2");
  assert.equal(id("terlama"), "2,3,1");
  assert.equal(id("masuk"), "1,2,3");
  assert.equal(id("pesanan"), "3,1,2");
  assert.equal(jadiUrut("ngawur"), "terbaru");
});
test("urut tidak mengubah daftar asli", () => {
  const sebelum = daftar.map((x) => x.id).join();
  urutkanAkun(daftar, "terlama");
  assert.equal(daftar.map((x) => x.id).join(), sebelum);
});
test("nomor WA: 0812…, +62, 812… jadi 62…; terlalu pendek = kosong", async () => {
  const { nomorWA } = await import("../../lib/hitung/akun-admin.ts");
  assert.equal(nomorWA("0857 1111-2222"), "6285711112222");
  assert.equal(nomorWA("+62 812 3456 7890"), "6281234567890");
  assert.equal(nomorWA("81234567890"), "6281234567890");
  assert.equal(nomorWA("12"), "");
  assert.equal(nomorWA(""), "");
});
test("alamat: bagian kosong dilewati, profil kosong = kosong", () => {
  assert.equal(susunAlamat(null), "");
  assert.equal(susunAlamat({ nama: "Budi" }), "");
  assert.equal(susunAlamat({ jalan: "Jl. Mawar 1", rt: "02", rw: "03", kelurahan: "Cibinong", kecamatan: "Cibinong", kota: "Bogor", provinsi: "Jawa Barat", kode_pos: "16911" }),
    "Jl. Mawar 1, RT 02/RW 03, Kel. Cibinong, Kec. Cibinong, Bogor, Jawa Barat 16911");
  assert.equal(susunAlamat({ jalan: "Jl. A", rt: "5", kota: "Depok" }), "Jl. A, RT 5/RW -, Depok");
});
