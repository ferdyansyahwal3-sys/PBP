// Uji layanan transaksi (mode mock) end-to-end tanpa browser: order, PO, booking, tagihan, kedaluwarsa, refund, anti-iseng, dua pembeli bersamaan.
// Kompilasi lib/ ke folder sementara (tsc) lalu jalankan. Jalankan: node scripts/uji/transaksi-servis.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const tmp = mkdtempSync(path.join(tmpdir(), "pbp-uji-"));
const stub = path.join(tmp, "stub", "server-only");
mkdirSync(stub, { recursive: true });
writeFileSync(path.join(stub, "index.js"), "");
writeFileSync(path.join(tmp, "tsconfig.json"), JSON.stringify({
  compilerOptions: { target: "ES2020", module: "commonjs", moduleResolution: "node10", outDir: path.join(tmp, "build"), rootDir: root, esModuleInterop: true, resolveJsonModule: true, skipLibCheck: true, strict: false, noEmit: false, incremental: false, jsx: "preserve", types: ["node"], typeRoots: [path.join(root, "node_modules/@types")] },
  include: [path.join(root, "lib/**/*.ts")],
  exclude: [path.join(root, "lib/ai/**"), path.join(root, "lib/repo/ai.ts")], // kelompok D memakai alias @/ dan tidak dibutuhkan uji ini
}));
execFileSync("npx", ["tsc", "-p", path.join(tmp, "tsconfig.json")], { cwd: root, stdio: "inherit" });
const run = path.join(tmp, "run"); mkdirSync(run);
process.chdir(run); // .data/ mock ada di folder sementara
process.env.NODE_PATH = [path.join(tmp, "stub"), path.join(root, "node_modules")].join(path.delimiter);
(await import("node:module")).default._initPaths();
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
const req = createRequire(path.join(tmp, "build/x.js"));
const B = (p) => req(path.join(tmp, "build/lib", p));
const { repoTransaksi: T } = B("repo/transaksi.js");
const { repoPengaturan: P } = B("repo/pengaturan.js");
const { penyimpan } = B("repo/penyimpan.js");
const { repo } = B("repo/index.js");
const { ambilTransaksiAktif } = B("repo/transaksi-aktif.js");

await P.simpan({ rekening_list: [{ bank: "BCA", no: "1234567890", atas_nama: "PBP" }] });
await P.simpanTarif([{ jenis: "pulau", kunci: "jawa", tarif_per_kg: 30000 }]); // pulau lain sengaja kosong
const ready = (await repo.listUlarPublik()).filter((u) => u.status.kode === "ready");
const poList = (await repo.listUlarPublik()).filter((u) => u.status.kode === "po");
const status = async (slug) => (await repo.getUlarPublik(slug)).status;
const dasar = (slug, o = {}) => ({ slug, tipe: "order", nama: "Budi", hp: "081234567890", alamat: "Jl. Mawar 12", kota: "Bandung", kode_pos: "40111", provinsi: "Jawa Barat", ipHash: "ip1", ...o });
const ok = (m) => console.log("OK", m);
const H = (s) => "0812" + String(s).padStart(8, "0");

// --- tarif kosong
let r = await T.buat(dasar(ready[0].slug, { provinsi: "Bali", ipHash: "x" }));
assert.equal(r.ok, false); assert.match(r.error, /Ongkir/); ok("wilayah tanpa tarif ditolak");

// --- ORDER + dua pembeli bersamaan
const [a, b] = await Promise.all([T.buat(dasar(ready[0].slug, { hp: H("081111"), nama: "A", ipHash: "ipA" })), T.buat(dasar(ready[0].slug, { hp: H("082222"), nama: "B", ipHash: "ipB" }))]);
console.log(JSON.stringify([a,b])); assert.equal([a, b].filter((x) => x.ok).length, 1); ok("dua pembeli bersamaan → satu berhasil");
const kode = (a.ok ? a : b).kode;
assert.equal((await status(ready[0].slug)).kode, "ditahan"); ok("ular jadi Diproses (ditahan)");
let v = await T.lacak(kode);
assert.equal(v.status, "menunggu_pembayaran"); assert.equal(v.bolehUpload, "penuh"); assert.equal(v.biaya.ongkir, Math.ceil(ready[0].berat_gram / 1000) * 30000);
assert.equal(v.biaya.total, ready[0].harga + v.biaya.ongkir);
assert.ok(!JSON.stringify(v).includes("081234") && v.hpSamar.includes("****")); ok("lacak: nominal benar, HP disamarkan");

assert.equal((await T.kirimBukti({ kode, buktiPath: "x.webp", rekeningTujuan: "BCA" })).ok, true);
v = await T.lacak(kode); assert.equal(v.status, "menunggu_konfirmasi"); assert.equal(v.batasBayar, null); ok("bukti masuk → hitung mundur berhenti");
const pay = (await penyimpan.paymentsOf(v.kode ? (await penyimpan.orderByKode(kode)).id : "")).at(-1);
assert.equal((await T.tolak(pay.id, "")).ok, false);
assert.equal((await T.tolak(pay.id, "Nominal kurang")).ok, true);
v = await T.lacak(kode); assert.equal(v.status, "menunggu_pembayaran"); assert.equal(v.alasanTolak, "Nominal kurang"); assert.ok(new Date(v.batasBayar) > new Date());
ok("bukti ditolak → menunggu pembayaran + alasan + batas baru");
await T.kirimBukti({ kode, buktiPath: "y.webp", rekeningTujuan: "BCA" });
const pay2 = (await penyimpan.paymentsOf((await penyimpan.orderByKode(kode)).id)).at(-1);
assert.equal((await T.acc(pay2.id)).ok, true);
assert.equal((await status(ready[0].slug)).kode, "sold"); ok("acc → ular Sold");
const id1 = (await penyimpan.orderByKode(kode)).id;
assert.equal((await T.kirim(id1, { kurir: "", resi: "" })).ok, false);
assert.equal((await T.kirim(id1, { kurir: "JNE", resi: "JN123", ongkirAktual: 55000 })).ok, true);
assert.equal((await T.aksiStatus(id1, "selesai")).ok, true);
v = await T.lacak(kode); assert.equal(v.status, "selesai"); assert.equal(v.noResi, "JN123"); ok("kirim + resi → selesai");
// ongkir per pulau
const inf = await T.infoForm(ready[1].slug);
assert.equal(inf.wilayah.find((w) => w.provinsi === "Bali").pulau, "bali");
assert.equal(inf.wilayah.find((w) => w.provinsi === "Aceh").tarif, null);
assert.equal(inf.wilayah.find((w) => w.provinsi === "DKI Jakarta").tarif, 30000); ok("ongkir per pulau: provinsi ikut tarif pulaunya");
// tambah ongkir (S3): hanya setelah lunas, link + bukti sendiri
assert.equal((await T.tambahOngkir(id1, { nominal: 0, catatan: "ONS" })).ok, false);
assert.equal((await T.tambahOngkir(id1, { nominal: 50000, catatan: "" })).ok, false);
const tt = await T.tambahOngkir(id1, { nominal: 50000, catatan: "Sehari sampai" });
assert.equal(tt.ok, true); const tok = tt.path.split("/").pop();
let tmb = await T.tambahanView(tok); assert.equal(tmb.data.nominal, 50000); assert.equal(tmb.data.status, "menunggu_bayar");
assert.equal((await T.lacak(kode)).ongkirTambahan[0].token, tok);
assert.equal((await T.kirimBuktiTambahan({ token: tok, buktiPath: "t.webp", rekeningTujuan: "BCA" })).ok, true);
assert.equal((await T.kirimBuktiTambahan({ token: tok, buktiPath: "t2.webp", rekeningTujuan: "BCA" })).ok, false);
const tid = (await T.detail(id1)).tambahan[0].id;
assert.equal((await T.tolakTambahan(tid, "Nominal kurang")).ok, true);
tmb = await T.tambahanView(tok); assert.equal(tmb.data.status, "menunggu_bayar"); assert.equal(tmb.data.alasanTolak, "Nominal kurang");
await T.kirimBuktiTambahan({ token: tok, buktiPath: "t3.webp", rekeningTujuan: "BCA" });
{
  const b = (await T.daftar("menunggu", { status: "aktif" })).find((x) => x.id === id1);
  assert.equal(b?.bukti?.tambahan, true); assert.equal(b.bukti.paymentId, tid); assert.equal(b.bukti.nominal, 50000);
  assert.ok((await T.hitungTab()).menunggu >= 1);
  assert.ok((await T.perluTindakan()).menungguKonfirmasi.some((x) => x.id === id1)); ok("bukti ongkir tambahan masuk tab Menunggu dan Dashboard");
}
assert.equal((await T.accTambahan(tid)).ok, true);
assert.equal((await T.tambahanView(tok)).data.status, "acc");
assert.equal((await T.batalkanTambahan(tid)).ok, false);
assert.equal((await T.lacak(kode)).biaya.total, ready[0].harga + Math.ceil(ready[0].berat_gram / 1000) * 30000);
ok("tambah ongkir: link, bukti, tolak, acc; total pesanan tidak berubah");
const belumLunas = await T.buat(dasar(ready[2].slug, { hp: H("083333"), ipHash: "ipC" }));
assert.equal((await T.tambahOngkir((await penyimpan.orderByKode(belumLunas.kode)).id, { nominal: 1000, catatan: "ONS" })).ok, false); ok("tambah ongkir ditolak sebelum bayar");
await T.aksiStatus((await penyimpan.orderByKode(belumLunas.kode)).id, "batal", "uji");
// retur
assert.equal((await T.retur(id1, { alasan: "Sakit", nominal: null })).ok, true);
assert.equal((await status(ready[0].slug)).kode, "sold"); ok("retur: ular tetap Sold");
assert.equal((await T.aksiStatus(id1, "kembaliKatalog")).ok, true);
assert.equal((await status(ready[0].slug)).kode, "ready"); ok("kembalikan ke katalog → Ready");
const d1 = await T.detail(id1); assert.equal(d1.refundDefault, d1.biaya.dibayar); assert.equal((await T.refundSelesai(id1)).ok, true);

// --- anti-iseng (2 menunggu per HP)
const h = H("083333");
assert.ok((await T.buat(dasar(ready[1].slug, { hp: h, ipHash: "i1" }))).ok);
assert.ok((await T.buat(dasar(ready[2].slug, { hp: h, ipHash: "i2" }))).ok);
const iseng = await T.buat(dasar(ready[3].slug, { hp: h, ipHash: "i3" }));
assert.equal(iseng.ok, false); assert.match(iseng.error, /Selesaikan pesanan/); ok("anti-iseng per HP");
// kedaluwarsa melepas
const o1 = await penyimpan.orderByKode((await penyimpan.semuaOrder()).find((o) => o.snake_id === ready[1].id && o.status === "menunggu_pembayaran").kode);
await penyimpan.patchOrder(o1.id, { batas_bayar: new Date(Date.now() - 1000).toISOString() });
assert.equal((await status(ready[1].slug)).kode, "ready");
assert.ok((await T.buat(dasar(ready[1].slug, { hp: H("084444"), ipHash: "i4" }))).ok); ok("kedaluwarsa 24 jam melepas ular, pembeli lain bisa pesan");

// --- BOOKING
const bk = ready[4];
assert.equal((await T.buat(dasar(bk.slug, { tipe: "booking", hp: H("085555"), ipHash: "b1" }))).ok, false); // DP wajib
const rb = await T.buat(dasar(bk.slug, { tipe: "booking", dp_persen: 30, hp: H("085555"), ipHash: "b1" }));
assert.ok(rb.ok);
let ob = await penyimpan.orderByKode(rb.kode);
assert.equal(ob.dp_nominal, Math.round(bk.harga * 0.3));
await T.kirimBukti({ kode: rb.kode, buktiPath: "dp.webp", rekeningTujuan: "BCA" });
const pdp = (await penyimpan.paymentsOf(ob.id)).at(-1); assert.equal(pdp.jenis, "dp"); assert.equal(pdp.nominal, ob.dp_nominal);
await T.acc(pdp.id);
ob = await penyimpan.orderById(ob.id);
assert.ok(ob.booking_batas); const st = await status(bk.slug); assert.equal(st.kode, "dibooking"); assert.equal(st.sisaHari, 35); ok("DP acc → Dibooking 35 hari");
assert.equal((await T.kirimBukti({ kode: rb.kode, buktiPath: "z", rekeningTujuan: "BCA" })).ok, false); // pelunasan wajib lewat tagihan
// foto makan (S4): tanpa foto tidak ditagih
assert.equal((await T.detail(ob.id)).rincianTagihan.biayaMakan, 0);
assert.ok((await T.tambahFotoMakan(ob.id, { path: "m1.webp", keterangan: "ASF" })).ok);
const tg = await T.buatTagihan(ob.id); assert.ok(tg.ok);
const token = tg.path.split("/").pop();
let tv = await T.tagihan(token); assert.ok(tv.ok);
const rinci = tv.data.rincian;
assert.equal(rinci.sisaHarga, bk.harga - ob.dp_nominal); assert.equal(rinci.biayaMakan, 15000); assert.equal(rinci.total, rinci.sisaHarga + rinci.ongkir + 15000);
ok("tagihan: sisa + ongkir + biaya makan 1 foto = " + rinci.total);
const tg2 = await T.buatTagihan(ob.id); // buat ulang: token lama mati, nominal tetap
assert.equal((await T.tagihan(token)).ok, false);
let token2 = tg2.path.split("/").pop(); tv = await T.tagihan(token2); assert.equal(tv.data.rincian.total, rinci.total); ok("token dibuat ulang: lama mati, nominal beku");
assert.equal((await T.tagihan("salah")).ok, false);
for (let i = 2; i <= 5; i++) assert.ok((await T.tambahFotoMakan(ob.id, { path: `m${i}.webp`, keterangan: "" })).ok);
assert.equal((await T.tambahFotoMakan(ob.id, { path: "m6.webp", keterangan: "" })).ok, false);
let dm = await T.detail(ob.id);
assert.equal(dm.fotoMakan.length, 5); assert.equal(dm.mingguDitagih, 1); assert.equal(dm.rincianTagihan.biayaMakan, 15000); // nominal beku
const idFoto = dm.fotoMakan[4].id;
assert.equal((await T.hapusFotoMakan(idFoto)).path, "m5.webp");
await penyimpan.patchOrder(ob.id, { akun_id: "akun-1" });
assert.equal((await T.lacak(rb.kode)).fotoMakan.length, 0); assert.equal((await T.lacak(rb.kode)).adaFotoMakan, true);
assert.equal((await T.lacak(rb.kode, "akun-2")).fotoMakan.length, 0);
assert.equal((await T.lacak(rb.kode, "akun-1")).fotoMakan.length, 4);
assert.equal(await T.pathFotoMakan(dm.fotoMakan[0].id, "akun-2"), null);
assert.equal(await T.pathFotoMakan(dm.fotoMakan[0].id, "akun-1"), "m1.webp");
assert.equal((await T.fotoMakanAkun("akun-1"))[0].foto.length, 4); assert.equal((await T.fotoMakanAkun("akun-2")).length, 0);
token2 = (await T.buatTagihan(ob.id, { hitungUlang: true })).path.split("/").pop();
dm = await T.detail(ob.id); assert.equal(dm.mingguDitagih, 4); assert.equal(dm.rincianTagihan.biayaMakan, 60000);
ok("foto makan: maks 5, hanya pemilik yang melihat, tagihan ikut jumlah foto setelah hitung ulang");
assert.equal((await T.kirimBukti({ token: token2, buktiPath: "lunas.webp", rekeningTujuan: "BCA" })).ok, true);
const pl = (await penyimpan.paymentsOf(ob.id)).at(-1); assert.equal(pl.jenis, "pelunasan"); assert.equal(pl.nominal, rinci.total + 3 * 15000); // 4 foto setelah hitung ulang
await T.acc(pl.id);
assert.equal((await T.tambahFotoMakan(ob.id, { path: "x.webp", keterangan: "" })).ok, false); // sudah lunas
assert.equal((await status(bk.slug)).kode, "sold"); assert.equal((await T.tagihan(token2)).alasan, "lunas"); ok("pelunasan acc → Sold, link tidak berlaku lagi");

// --- BOOKING kedaluwarsa + refund
const bk2 = ready[5];
const rk = await T.buat(dasar(bk2.slug, { tipe: "booking", dp_persen: 50, hp: H("086666"), ipHash: "k1" }));
let ok2 = await penyimpan.orderByKode(rk.kode);
await T.kirimBukti({ kode: rk.kode, buktiPath: "d", rekeningTujuan: "BCA" });
await T.acc((await penyimpan.paymentsOf(ok2.id)).at(-1).id);
await penyimpan.patchOrder(ok2.id, { booking_batas: new Date(Date.now() - 1000).toISOString() });
assert.equal((await status(bk2.slug)).kode, "ready");
const dk = await T.detail(ok2.id);
assert.equal(dk.status, "kedaluwarsa"); assert.equal(dk.refundDefault, 0); assert.ok(!dk.aksi.refund);
assert.equal((await T.tolak((await penyimpan.paymentsOf(ok2.id)).at(-1).id, "x")).ok, false);
assert.equal((await T.refundSelesai(ok2.id)).ok, false); ok("booking kedaluwarsa: ular Ready, DP hangus (tanpa refund)");
const h3 = (await T.perluTindakan()); assert.ok(Array.isArray(h3.h3));

// --- PO
const po = poList[0];
assert.equal((await T.buat(dasar(po.slug, { tipe: "order", hp: H("087777"), ipHash: "p0" }))).ok, false);
assert.equal((await T.buat(dasar(po.slug, { tipe: "po", hp: H("087777"), ipHash: "p1" }))).field, "dp_persen");
assert.equal((await T.buat(dasar(po.slug, { tipe: "po", dp_persen: 35, hp: H("087777"), ipHash: "p1" }))).field, "dp_persen");
const rp = await T.buat(dasar(po.slug, { tipe: "po", dp_persen: 70, hp: H("087777"), ipHash: "p1" }));
assert.ok(rp.ok);
let op = await penyimpan.orderByKode(rp.kode); assert.equal(op.dp_persen, 70); assert.equal((await T.lacak(rp.kode)).ular.po_estimasi, po.po_estimasi);
await T.kirimBukti({ kode: rp.kode, buktiPath: "d", rekeningTujuan: "BCA" });
await T.acc((await penyimpan.paymentsOf(op.id)).at(-1).id);
assert.equal((await status(po.slug)).kode, "po_dipesan");
const tp = await T.buatTagihan(op.id); const tpv = await T.tagihan(tp.path.split("/").pop());
assert.equal(tpv.data.rincian.biayaMakan, 0); assert.equal(tpv.data.rincian.total, po.harga - op.dp_nominal + tpv.data.rincian.ongkir);
assert.equal((await T.aksiStatus(op.id, "batal", "PO gagal")).ok, true);
const dpo = await T.detail(op.id); assert.equal(dpo.refundDefault, op.dp_nominal); ok("PO: DP → PO·Dipesan → tagihan tanpa biaya makan → gagal = DP utuh");
assert.equal((await status(po.slug)).kode, "po");

// --- titik sambung & hapus ular
const aktif = await ambilTransaksiAktif(); assert.ok(aktif.has(bk.id));
assert.equal(await T.snakeAdaTransaksi(bk.id), true); assert.equal(await T.snakeAdaTransaksi("tidak-ada"), false);
const tab = await T.hitungTab(); assert.ok(typeof tab.booking === "number");
// --- kode diskon
const { repoDiskon: D } = B("repo/diskon.js");
const { hariWIB } = B("hitung/diskon.js");
const sisaReady = (await repo.listUlarPublik()).filter((u) => u.status.kode === "ready");
const u1 = sisaReady[0], u2 = sisaReady[1];
const isiKode = { kode: "HEMAT", potongan: 100_000, mulai: hariWIB(), selesai: hariWIB(), kuota: 1, aktif: true };
assert.equal((await D.simpan(null, isiKode)).ok, true);
assert.equal((await D.simpan(null, isiKode)).ok, false);
let rd = await T.buat(dasar(u1.slug, { hp: H("0901"), ipHash: "d1", kode_diskon: "ngawur" }));
assert.equal(rd.field, "kode_diskon");
rd = await T.buat(dasar(u1.slug, { hp: H("0902"), ipHash: "d2", kode_diskon: " hemat ", tipe: "booking", dp_persen: 50 }));
assert.equal(rd.ok, true, JSON.stringify(rd));
let od = await penyimpan.orderByKode(rd.kode);
assert.equal(od.harga, u1.harga - 100_000); assert.equal(od.diskon, 100_000); assert.equal(od.kode_diskon, "HEMAT");
assert.equal(od.total, od.harga + od.ongkir); assert.equal(od.dp_nominal, Math.round(od.harga * 0.5));
assert.equal((await T.lacak(rd.kode)).biaya.diskon, 100_000);
assert.equal((await D.daftar())[0].terpakai, 1);
const habis = await T.buat(dasar(u2.slug, { hp: H("0903"), ipHash: "d3", kode_diskon: "HEMAT" }));
assert.equal(habis.ok, false); assert.match(habis.error, /habis/);
assert.equal((await T.aksiStatus(od.id, "batal", "uji")).ok, true);
assert.equal((await D.daftar())[0].terpakai, 0);
// dua pembeli berebut satu kuota: hanya satu yang dapat
const rebut = await Promise.all([u1, u2].map((u, i) => T.buat(dasar(u.slug, { hp: H("091" + i), ipHash: "r" + i, kode_diskon: "HEMAT" }))));
assert.equal(rebut.filter((x) => x.ok).length, 1, JSON.stringify(rebut));
ok("diskon: dipotong, DP ikut harga potongan, kuota habis, batal mengembalikan, berebut aman");
console.log("SEMUA LOLOS");
