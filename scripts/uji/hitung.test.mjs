// Tes unit lib/hitung (contoh angka PRD §5.3–5.5). Jalankan: node --test scripts/uji/hitung.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { hitungOngkir, kgDibulatkan, cariTarif } from "../../lib/hitung/ongkir.ts";
import * as b from "../../lib/hitung/biaya.ts";
import { statusOrder, ringkasAktif, aksiAdmin, tokenTagihanBerlaku } from "../../lib/hitung/status.ts";
import * as t from "../../lib/hitung/transisi.ts";
import { buatKodeLacak, buatTokenTagihan, kodeValid, normalisasiHP, samarkanHP, normalisasiKode } from "../../lib/hitung/kode.ts";
import { cocokProvinsi } from "../../lib/hitung/wilayah.ts";
import { REGIONS } from "../../lib/hitung/regions.ts";

const D = (s) => new Date(s);
const dasar = {
  id: "o1", kode: "PBP-AAAAAAAA", snake_id: "s1", tipe: "order", status: "menunggu_pembayaran", nama: "A", hp: "6281", email: null,
  alamat: "x", kota: "y", kode_pos: "1", wilayah_mode: "kelompok", wilayah_kunci: "jawa", harga: 1_000_000,
  berat_gram_snapshot: 1250, tarif_snapshot: 30000, ongkir: 60000, dp_persen: null, dp_nominal: null, biaya_makan: null, total: 1_060_000,
  batas_bayar: "2026-12-02T00:00:00Z", booking_mulai: null, booking_batas: null, token_tagihan: null, token_tagihan_dibuat: null,
  kurir: null, no_resi: null, ongkir_aktual: null, refund_nominal: null, refund_pada: null, retur_alasan: null, retur_pada: null,
  catatan_admin: null, ip_hash: null, kembali_ke_katalog: false, dibuat_pada: "2026-12-01T00:00:00Z",
};
const pay = (jenis, status, nominal = 1) => ({ id: "p" + Math.random(), order_id: "o1", jenis, nominal, bukti_path: null, status, alasan_tolak: null, rekening_tujuan: null, dikonfirmasi_pada: null, dibuat_pada: "2026-12-01T00:00:00Z" });

test("ongkir §5.3: 1.250 g → 2 kg × tarif; minimal 1 kg", () => {
  assert.equal(kgDibulatkan(1250), 2);
  assert.equal(kgDibulatkan(1000), 1);
  assert.equal(kgDibulatkan(80), 1);
  assert.equal(hitungOngkir(1250, 30000), 60000);
  assert.equal(hitungOngkir(450, 45000), 45000);
});
test("tarif: per pulau, kosong → null (tanyakan via WA)", () => {
  const rates = [{ jenis: "pulau", kunci: "jawa", tarif_per_kg: 30000 }, { jenis: "kelompok", kunci: "luar_jawa", tarif_per_kg: 99 }];
  assert.equal(cariTarif(rates, { pulau: "jawa" }), 30000);
  assert.equal(cariTarif(rates, { pulau: "bali_nusa_tenggara" }), null);
  assert.equal(cariTarif(rates, { pulau: "papua" }), null);
});
test("tarif: 3 kelompok, Papua terpisah dari Luar Pulau Jawa", () => {
  const rates = [{ jenis: "kelompok", kunci: "jawa", tarif_per_kg: 1 }, { jenis: "kelompok", kunci: "luar_jawa", tarif_per_kg: 2 }, { jenis: "kelompok", kunci: "papua", tarif_per_kg: 3 }];
  assert.equal(cariTarif(rates, { pulau: "jawa" }, "kelompok"), 1);
  assert.equal(cariTarif(rates, { pulau: "sumatra" }, "kelompok"), 2);
  assert.equal(cariTarif(rates, { pulau: "maluku" }, "kelompok"), 2);
  assert.equal(cariTarif(rates, { pulau: "papua" }, "kelompok"), 3);
  assert.equal(cariTarif(rates, { pulau: "jawa" }), null);
});
test("pulau: kode provinsi terpetakan ke 7 pulau", async () => {
  const { pulauDariKode } = await import("../../lib/hitung/regions.ts");
  const peta = { 11: "sumatra", 21: "sumatra", 31: "jawa", 36: "jawa", 51: "bali_nusa_tenggara", 53: "bali_nusa_tenggara", 61: "kalimantan", 65: "kalimantan", 71: "sulawesi", 76: "sulawesi", 81: "maluku", 82: "maluku", 91: "papua", 96: "papua" };
  for (const [k, v] of Object.entries(peta)) assert.equal(pulauDariKode(k), v);
  assert.equal(new Set(Object.values(peta)).size, 7);
});
test("DP & opsi", () => {
  assert.equal(b.hitungDP(3_500_000, 30), 1_050_000);
  assert.equal(b.hitungDP(1_000_000, 50), 500_000);
  assert.ok(b.dpValid(30, [30, 40, 50]));
  assert.ok(!b.dpValid(35, [30, 40, 50]));
});
test("biaya makan §5.5: hari 1–7 = 1 minggu, hari ke-10 = 2 minggu, maks 5", () => {
  const m = D("2026-12-01T00:00:00Z");
  const hariKe = (n) => b.mingguBerjalan(m, new Date(m.getTime() + (n - 1) * 86_400_000 + 3_600_000));
  assert.equal(hariKe(1), 1); assert.equal(hariKe(7), 1); assert.equal(hariKe(8), 2);
  assert.equal(hariKe(10), 2); assert.equal(hariKe(35), 5); assert.equal(hariKe(60), 5);
  assert.equal(b.biayaMakan(5, 15000), 75000);
  assert.deepEqual(b.simulasiBiayaMakan(15000).map((x) => x.nominal), [15000, 30000, 45000, 60000, 75000]);
});
test("biaya makan maksimum 5 minggu = 75.000", () => {
  assert.equal(b.biayaMakanSaatKedaluwarsa(15000), 75_000);
});
test("batas booking, sisa hari, H-3", () => {
  const mulai = D("2026-12-01T00:00:00Z");
  const batas = b.bookingBatas(mulai, 35);
  assert.equal(batas.toISOString(), "2027-01-05T00:00:00.000Z");
  assert.equal(b.sisaHari(batas, D("2026-12-31T00:00:00Z")), 5);
  assert.ok(!b.hampirJatuhTempo(batas, D("2026-12-31T00:00:00Z")));
  assert.ok(b.hampirJatuhTempo(batas, D("2027-01-02T12:00:00Z")));
  assert.ok(!b.hampirJatuhTempo(batas, D("2027-01-06T00:00:00Z")));
});
test("tagihan: booking = sisa + ongkir + makan; PO tanpa makan", () => {
  const r = b.rincianTagihan({ tipe: "booking", harga: 3_000_000, dp: 900_000, ongkir: 60_000, minggu: 3, perMinggu: 15000 });
  assert.equal(r.sisaHarga, 2_100_000); assert.equal(r.biayaMakan, 45000); assert.equal(r.total, 2_205_000);
  const p = b.rincianTagihan({ tipe: "po", harga: 3_000_000, dp: 1_500_000, ongkir: 60_000, minggu: 3, perMinggu: 15000 });
  assert.equal(p.biayaMakan, 0); assert.equal(p.total, 1_560_000);
});
test("status order turunan", () => {
  const now = D("2026-12-01T10:00:00Z");
  assert.equal(statusOrder(dasar, [], now), "menunggu_pembayaran");
  assert.equal(statusOrder(dasar, [], D("2026-12-02T00:00:01Z")), "kedaluwarsa");
  assert.equal(statusOrder(dasar, [pay("penuh", "menunggu")], D("2026-12-09T00:00:00Z")), "menunggu_konfirmasi"); // hitung mundur berhenti
  assert.equal(statusOrder(dasar, [pay("penuh", "acc")], now), "dibayar");
  assert.equal(statusOrder(dasar, [pay("penuh", "ditolak")], now), "menunggu_pembayaran");
  const bk = { ...dasar, tipe: "booking", booking_mulai: "2026-12-01T00:00:00Z", booking_batas: "2027-01-05T00:00:00Z" };
  assert.equal(statusOrder(bk, [pay("dp", "acc")], now), "dibayar");
  assert.equal(statusOrder(bk, [pay("dp", "acc")], D("2027-01-05T00:00:01Z")), "kedaluwarsa");
  assert.equal(statusOrder(bk, [pay("dp", "acc"), pay("pelunasan", "menunggu")], D("2027-01-06T00:00:00Z")), "menunggu_konfirmasi");
});
test("ringkasAktif → status ular (kunci, sold, retur tetap sold, kembali ke katalog)", () => {
  const now = D("2026-12-01T10:00:00Z");
  assert.equal(ringkasAktif(dasar, [], D("2026-12-03T00:00:00Z")), null);
  assert.equal(ringkasAktif(dasar, [], now).status, "menunggu_pembayaran");
  assert.equal(ringkasAktif(dasar, [pay("penuh", "acc")], now).lunas, true);
  assert.equal(ringkasAktif({ ...dasar, status: "retur" }, [pay("penuh", "acc")], now).lunas, true);
  assert.equal(ringkasAktif({ ...dasar, status: "retur", kembali_ke_katalog: true }, [pay("penuh", "acc")], now), null);
});
test("transisi: acc DP booking memulai masa; tolak memberi batas baru; pelunasan ditolak tetap dibayar", () => {
  const ctx = { sekarang: D("2026-12-01T00:00:00Z"), tahanJam: 24, bookingMaksHari: 35 };
  const a = t.acc({ tipe: "booking" }, { jenis: "dp" }, ctx, b.bookingBatas);
  assert.equal(a.order.booking_batas, "2027-01-05T00:00:00.000Z");
  const x = t.tolak({ jenis: "penuh" }, "buram", ctx, b.tambahJam);
  assert.equal(x.order.status, "menunggu_pembayaran"); assert.equal(x.order.batas_bayar, "2026-12-02T00:00:00.000Z");
  assert.equal(t.tolak({ jenis: "pelunasan" }, "kurang", ctx, b.tambahJam).order.status, "dibayar");
});
test("aksi admin & token tagihan", () => {
  const now = D("2026-12-05T00:00:00Z");
  const bk = { ...dasar, tipe: "booking", status: "dibayar", booking_batas: "2027-01-05T00:00:00Z", token_tagihan: "tok" };
  const a = aksiAdmin(bk, [pay("dp", "acc")], now);
  assert.ok(a.buatTagihan && !a.dikemas && a.batal && !a.refund);
  assert.ok(tokenTagihanBerlaku(bk, [pay("dp", "acc")], now));
  assert.ok(!tokenTagihanBerlaku(bk, [pay("dp", "acc"), pay("pelunasan", "acc")], now));
  assert.ok(!tokenTagihanBerlaku(bk, [pay("dp", "acc")], D("2027-01-06T00:00:00Z")));
  const kd = { ...dasar, tipe: "booking", status: "kedaluwarsa" };
  assert.ok(!aksiAdmin(kd, [pay("dp", "acc", 100)], now).refund, "DP booking kedaluwarsa hangus, tidak ada refund");
  assert.ok(aksiAdmin({ ...dasar, tipe: "po", status: "batal" }, [pay("dp", "acc", 100)], now).refund, "PO gagal: DP utuh");
  assert.ok(aksiAdmin({ ...dasar, status: "dikirim" }, [pay("penuh", "acc")], now).retur);
});
test("kode lacak & HP", () => {
  const k = buatKodeLacak();
  assert.ok(kodeValid(k), k); assert.ok(k.length >= 10);
  assert.notEqual(buatKodeLacak(), buatKodeLacak());
  assert.equal(buatTokenTagihan().length, 32);
  assert.equal(normalisasiKode("pbp 7k3qx9m2"), "PBP-7K3QX9M2");
  assert.equal(normalisasiHP("0822-4183-4495"), "6282241834495");
  assert.equal(normalisasiHP("+62 822 4183 4495"), "6282241834495");
  assert.equal(normalisasiHP("12345"), null);
  assert.equal(samarkanHP("6282241834495"), "6282****4495");
});
test("geocoder → regions (§5.10)", () => {
  const r = (n) => cocokProvinsi(n, REGIONS)?.provinsi ?? null;
  assert.equal(r("Daerah Khusus Ibukota Jakarta"), "DKI Jakarta");
  assert.equal(r("Daerah Khusus Jakarta"), "DKI Jakarta");
  assert.equal(r("Daerah Istimewa Yogyakarta"), "DI Yogyakarta");
  assert.equal(r("Jawa Barat"), "Jawa Barat");
  assert.equal(r("Bangka Belitung Islands"), "Kepulauan Bangka Belitung");
  assert.equal(r("Provinsi Bali"), "Bali");
  assert.equal(r("Negeri Antah Berantah"), null);
  assert.equal(r(undefined), null);
});
test("geocoder ISO cadangan (Jakarta tanpa 'state')", async () => {
  const { cocokProvinsiIso } = await import("../../lib/hitung/wilayah.ts");
  assert.equal(cocokProvinsiIso("ID-JK", REGIONS)?.provinsi, "DKI Jakarta");
  assert.equal(cocokProvinsiIso("ID-YO", REGIONS)?.provinsi, "DI Yogyakarta");
  assert.equal(cocokProvinsiIso("ID-XX", REGIONS), null);
});
