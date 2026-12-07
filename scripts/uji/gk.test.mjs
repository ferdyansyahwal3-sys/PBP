// Uji logika kelompok G (isi nota) dan K (ubah dataset gen). node --test scripts/uji/gk.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buatNota } from "../../lib/email/nota.ts";
import { buangGen, susunAturan, susunGen } from "../../lib/gen/ubah.ts";

const data = JSON.parse(readFileSync("lib/gen/data/genes.json", "utf8"));
const isi = (g) => ({ nama: g.nama, tipe: g.tipe, kompleks: g.kompleks, superNama: g.superNama, lethal: g.lethal, risiko: g.catatanRisiko ?? g.masalahKesehatan, sumber: g.sumber });

test("simpan ulang tanpa perubahan tidak mengubah satu gen pun", () => {
  for (const g of data.genes) assert.deepEqual(susunGen(data, isi(g), g.nama).gen, g, g.nama);
});
test("ganti nama ikut mengganti aturan; nama kembar ditolak", () => {
  const r = data.aturan[0];
  const g = data.genes.find((x) => x.nama === r.a);
  const h = susunGen(data, { ...isi(g), nama: "Nama Baru" }, g.nama);
  assert.ok(h.ok && h.data.aturan.some((x) => x.a === "Nama Baru"));
  assert.ok(!h.data.aturan.some((x) => x.a === g.nama || x.b === g.nama));
  assert.equal(susunGen(data, isi(g), null).ok, false);
});
test("hapus gen membuang aturannya; aturan ganda ditolak", () => {
  const r = data.aturan[0];
  const h = buangGen(data, r.a);
  if (h.ok) assert.ok(!h.data.aturan.some((x) => x.a === r.a || x.b === r.a));
  assert.equal(susunAturan(data, { a: r.b, b: r.a, nama: "x", tingkat: null, efek: null, catatan: null }, null).ok, false);
});
test("nota: nominal benar dan isian pembeli di-escape", () => {
  const d = {
    order: { kode: "PBP-1", tipe: "booking", nama: "<b>Budi</b>", dibuat_pada: "2026-12-01T00:00:00Z", alamat: "Jl. A", kota: "Bogor", wilayah_kunci: "Jawa Barat", kode_pos: "16110" },
    biaya: { harga: 1000000, ongkir: 50000, biayaMakan: null, total: 1050000, dibayar: 300000, sisa: 750000 },
    payments: [{ status: "acc", jenis: "dp", nominal: 300000, dibuat_pada: "2026-12-01T00:00:00Z" }, { status: "ditolak", jenis: "dp", nominal: 1, dibuat_pada: "2026-12-01T00:00:00Z" }],
    tambahan: [], ular: { nama: "Pastel" }, label: "DP diterima",
  };
  const n = buatNota(d, "https://toko.example/");
  assert.match(n.subjek, /^Nota pembayaran PBP-1/);
  assert.ok(!n.html.includes("<b>Budi"));
  assert.match(n.teks, /Sisa yang belum dibayar: Rp750\.000/);
  assert.match(n.teks, /https:\/\/toko\.example\/pesanan\/PBP-1/);
  assert.ok(!n.teks.includes("Rp1\n"));
});
