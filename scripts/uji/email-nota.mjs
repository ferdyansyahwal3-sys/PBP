// Uji email nota dan pemberitahuan lewat layanan asli dalam mode mock (tidak ada email yang benar-benar terkirim).
// node scripts/uji/email-nota.mjs [folder-hasil]
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const hasil = path.resolve(process.argv[2] ?? path.join(tmpdir(), "pbp-email-hasil"));
const tmp = mkdtempSync(path.join(tmpdir(), "pbp-email-"));
mkdirSync(path.join(tmp, "stub", "server-only"), { recursive: true });
writeFileSync(path.join(tmp, "stub", "server-only", "index.js"), "");
writeFileSync(path.join(tmp, "tsconfig.json"), JSON.stringify({
  compilerOptions: { target: "ES2020", module: "commonjs", moduleResolution: "node10", outDir: path.join(tmp, "build"), rootDir: root, esModuleInterop: true, resolveJsonModule: true, skipLibCheck: true, strict: false, noEmit: false, incremental: false, jsx: "preserve", types: ["node"], typeRoots: [path.join(root, "node_modules/@types")] },
  include: [path.join(root, "lib/**/*.ts")],
  exclude: [path.join(root, "lib/ai/**"), path.join(root, "lib/repo/ai.ts")],
}));
execFileSync("npx", ["tsc", "-p", path.join(tmp, "tsconfig.json")], { cwd: root, stdio: "inherit" });
const run = path.join(tmp, "run"); mkdirSync(run);
process.chdir(run);
process.env.NODE_PATH = [path.join(tmp, "stub"), path.join(root, "node_modules")].join(path.delimiter);
(await import("node:module")).default._initPaths();
for (const k of ["NEXT_PUBLIC_SUPABASE_URL", "GMAIL_APP_PASSWORD", "RESEND_API_KEY", "EMAIL_PENGIRIM"]) delete process.env[k]; // pastikan mode mock
process.env.NEXT_PUBLIC_SITE_URL = "https://www.presidenballpython.com";
const req = createRequire(path.join(tmp, "build/x.js"));
const B = (p) => req(path.join(tmp, "build/lib", p));
const { repoTransaksi: T } = B("repo/transaksi.js");
const { repoPengaturan: P } = B("repo/pengaturan.js");
const { penyimpan } = B("repo/penyimpan.js");
const { repo } = B("repo/index.js");
const { kirimNota } = B("email/nota-order.js");
const { buatNota } = B("email/nota.js");

await P.simpan({ wa: "081200000000", rekening_list: [{ bank: "BCA", no: "1234567890", atas_nama: "PBP" }], biaya_makan_mingguan: 25000 });
await P.simpanTarif([{ jenis: "pulau", kunci: "jawa", tarif_per_kg: 30000 }]);
const ready = (await repo.listUlarPublik()).filter((u) => u.status.kode === "ready");
const keluar = path.join(run, ".data", "email-keluar");
const berkas = () => { try { return readdirSync(keluar).sort(); } catch { return []; } };
mkdirSync(hasil, { recursive: true });

let urut = 0;
async function pesan(slug, o = {}) {
  urut++;
  const r = await T.buat({ slug, tipe: "order", nama: "Budi Santoso", hp: `08120000${1000 + urut}`, email: "pembeli@contoh.test", alamat: "Jl. Mawar No. 12, RT 01/RW 02, Kel. Sukajadi, Kec. Sukajadi", kota: "Kota Bandung", kode_pos: "40162", provinsi: "Jawa Barat", ipHash: `ip${urut}`, ...o });
  assert.ok(r.ok, r.error);
  return (await penyimpan.orderByKode(r.kode)).id;
}
async function bayar(id) {
  const o = await penyimpan.orderById(id);
  const r = await T.kirimBukti({ kode: o.kode, buktiPath: "x.webp", rekeningTujuan: "BCA" });
  assert.ok(r.ok, r.error);
  assert.ok((await T.acc((await penyimpan.paymentsOf(id)).at(-1).id)).ok);
}
async function ongkirTambahan(id, nominal, catatan) {
  const t = await T.tambahOngkir(id, { nominal, catatan });
  assert.ok(t.ok, t.error);
  assert.ok((await T.kirimBuktiTambahan({ token: t.path.split("/").pop(), buktiPath: "t.webp", rekeningTujuan: "BCA" })).ok);
  assert.ok((await T.accTambahan((await T.detail(id)).tambahan.at(-1).id)).ok);
}
async function kirim(nama, id) {
  await new Promise((r) => setTimeout(r, 5)); // nama berkas = jam, jangan bertabrakan
  const sebelum = berkas();
  const h = await kirimNota(id);
  assert.ok(h.ok, h.error);
  const baru = berkas().filter((f) => !sebelum.includes(f));
  assert.equal(baru.length, 1);
  cpSync(path.join(keluar, baru[0]), path.join(hasil, `${nama}.html`));
  const nota = buatNota(await T.detail(id), process.env.NEXT_PUBLIC_SITE_URL, { wa: (await P.get()).wa });
  writeFileSync(path.join(hasil, `${nama}.txt`), `${nota.subjek}\n\n${nota.teks}\n`);
  // versi teks dan HTML harus memuat nominal yang sama
  const angka = (s) => [...new Set(s.match(/Rp[\d.]+/g))].sort();
  assert.deepEqual(angka(nota.teks), angka(nota.html), `${nama}: nominal teks dan HTML beda`);
  assert.ok(nota.html.length < 90_000, "Gmail memotong email di atas ±102 KB");
  console.log("OK", nama, "·", nota.subjek);
}

// 1. order biasa
const a = await pesan(ready[0].slug); await bayar(a); await kirim("1-order-biasa", a);
// 2. setelah ongkir tambahan diterima
await ongkirTambahan(a, 50000, "Naik layanan sehari sampai"); await kirim("2-ongkir-tambahan", a);
// 3. nama/alamat panjang + baris terbanyak: booking, DP, biaya makan (nota DP), lalu pelunasan + 4 ongkir tambahan
const b = await pesan(ready[1].slug, { tipe: "booking", dp_persen: 30, nama: "Raden Mas Muhammad Alexander Wijayakusumaningrat Purbodiningrat", email: "alamat.email.yang.sangat.panjang.sekali@contoh.test", alamat: "Perumahan Griya Taman Sari Indah Permai Blok AA-17 Nomor 128B, JalanTanpaSpasiYangPanjangSekaliUntukUjiPemotonganBarisDiLayarHP, dekat pos ronda sebelah masjid, RT 012/RW 013, Kel. Sukamaju Baru, Kec. Tapos", kota: "Kabupaten Bandung Barat" });
await bayar(b); await kirim("3a-booking-dp", b);
for (const k of ["ASF", "Rat", "Mencit"]) assert.ok((await T.tambahFotoMakan(b, { path: "m.webp", keterangan: k })).ok);
assert.ok((await T.buatTagihan(b)).ok);
const ob = await penyimpan.orderById(b);
assert.ok((await T.kirimBukti({ kode: ob.kode, token: ob.token_tagihan, buktiPath: "l.webp", rekeningTujuan: "BCA" })).ok);
assert.ok((await T.acc((await penyimpan.paymentsOf(b)).at(-1).id)).ok);
for (const [n, c] of [[50000, "Naik layanan sehari sampai"], [25000, "Packing kayu tambahan supaya aman di perjalanan jauh antar pulau"], [15000, "Heat pack"], [10000, "Asuransi pengiriman"]]) await ongkirTambahan(b, n, c);
await kirim("3b-panjang-banyak-baris", b);
// 4. tanpa email: tidak ada yang terkirim, admin dapat pesan jelas
const c = await pesan(ready[2].slug, { email: null }); await bayar(c);
const n = berkas().length;
const h = await kirimNota(c);
assert.deepEqual(h, { ok: false, error: "Pembeli tidak mengisi email" });
assert.equal(berkas().length, n);
console.log("OK 4-tanpa-email ·", h.error);


// 5. pemberitahuan lain
const { kirimNotif, notifPesananBaru, kirimKedaluwarsa } = B("email/notif-order.js");
const { buatNotif } = B("email/notif.js");
const { emailTerakhir } = B("repo/email.js");
process.env.EMAIL_ADMIN = "admin@contoh.test";
async function notif(nama, jenis, id, x = {}) {
  await new Promise((r) => setTimeout(r, 5));
  const sebelum = berkas();
  assert.equal(await kirimNotif(jenis, id, x), true, `${nama} tidak terkirim`);
  const baru = berkas().filter((f) => !sebelum.includes(f));
  assert.equal(baru.length, 1, nama);
  cpSync(path.join(keluar, baru[0]), path.join(hasil, `n-${nama}.html`));
  const set = await P.get();
  const n = buatNotif(jenis, await T.detail(id), { situs: process.env.NEXT_PUBLIC_SITE_URL, wa: set.wa, rekening: set.rekening_list, ...x });
  const angka = (t) => [...new Set(t.match(/Rp[\d.]+/g))].sort();
  assert.deepEqual(angka(n.teks), angka(n.html.replace(/<div style="display:none.*?<\/div>/, "")), `${nama}: nominal teks dan HTML beda`);
  writeFileSync(path.join(hasil, `n-${nama}.txt`), `${n.subjek}\n\n${n.teks}\n`);
  assert.ok(!/undefined|null|NaN/.test(n.teks), `${nama}: ada isian kosong\n${n.teks}`);
  console.log("OK", nama, "·", n.subjek);
  return n;
}
const lain = (await repo.listUlarPublik()).filter((u) => u.status.kode === "ready");
const bukti = async (id, token) => { const o = await penyimpan.orderById(id); const r = await T.kirimBukti({ kode: o.kode, token, buktiPath: "x.webp", rekeningTujuan: "BCA" }); assert.ok(r.ok && r.orderId === id, r.error); return (await penyimpan.paymentsOf(id)).at(-1); };

const d1 = await pesan(lain[0].slug);
await notif("01-pesanan-dibuat", "pesanan_dibuat", d1);
await notif("05a-admin-pesanan", "admin_pesanan", d1);
let p = await bukti(d1);
await notif("05b-admin-bukti", "admin_bukti", d1);
assert.equal((await T.tolak(p.id, "Nominal kurang Rp10.000")).orderId, d1);
await notif("02-bukti-ditolak", "bukti_ditolak", d1);
p = await bukti(d1); assert.ok((await T.acc(p.id)).ok);
const tt = await T.tambahOngkir(d1, { nominal: 50000, catatan: "Sehari sampai" }); assert.ok(tt.ok);
const token = tt.path.split("/").pop();
await notif("08a-ongkir-tambahan", "ongkir_tambahan", d1, { token });
assert.ok((await T.kirimBuktiTambahan({ token, buktiPath: "t.webp", rekeningTujuan: "BCA" })).ok);
const tid = (await T.detail(d1)).tambahan[0].id;
assert.equal((await T.tolakTambahan(tid, "Foto buram")).orderId, d1);
await notif("08b-ongkir-ditolak", "ongkir_ditolak", d1, { tambahanId: tid });
assert.ok((await T.kirim(d1, { kurir: "JNE", resi: "JN123456", ongkirAktual: null })).ok);
await notif("04-dikirim", "dikirim", d1);
assert.ok((await T.retur(d1, { alasan: "Ular sakit saat sampai", nominal: 1000000 })).ok);
await notif("10a-retur", "retur", d1);
assert.ok((await T.refundSelesai(d1)).ok);
await notif("10b-refund", "refund", d1);

const bk = await pesan(lain[1].slug, { tipe: "booking", dp_persen: 30 });
p = await bukti(bk); assert.ok((await T.acc(p.id)).ok);
assert.ok((await T.tambahFotoMakan(bk, { path: "m.webp", keterangan: "ASF 1 ekor" })).ok);
await notif("11-foto-makan", "foto_makan", bk, { keterangan: "ASF 1 ekor" });
assert.ok((await T.buatTagihan(bk)).ok);
const nt = await notif("03-tagihan", "tagihan", bk);
const dt = await T.detail(bk);
assert.ok(nt.teks.includes(`Harus dibayar: Rp${dt.biaya.sisa.toLocaleString("id-ID")}`));
assert.equal(dt.biaya.harga + dt.biaya.ongkir + (dt.biaya.biayaMakan ?? 0) - dt.biaya.dibayar, dt.biaya.sisa, "rincian tagihan tidak cocok dengan total");

const bt = await pesan(lain[2].slug); p = await bukti(bt); assert.ok((await T.acc(p.id)).ok);
assert.ok((await T.aksiStatus(bt, "batal", "uji")).ok);
const nb = await notif("09a-batal-sudah-bayar", "batal", bt);
assert.match(nb.teks, /akan kami kembalikan/);

// kedaluwarsa lewat jadwal harian: sekali saja, DP booking hangus
const ke1 = await pesan(lain[3].slug);
const ke2 = await pesan(lain[4].slug, { tipe: "booking", dp_persen: 30 }); p = await bukti(ke2); assert.ok((await T.acc(p.id)).ok);
const lalu = new Date(Date.now() - 3_600_000).toISOString();
await penyimpan.patchOrder(ke1, { batas_bayar: lalu });
await penyimpan.patchOrder(ke2, { booking_batas: lalu });
assert.equal(await kirimKedaluwarsa(), 2);
assert.equal(await kirimKedaluwarsa(), 0, "jadwal mengirim dua kali");
assert.match((await emailTerakhir(ke2)).subjek, /^Pesanan kedaluwarsa/);
assert.equal(await kirimKedaluwarsa(new Date(Date.now() + 10 * 86_400_000)), 0);
await notif("09b-kedaluwarsa-dp-hangus", "kedaluwarsa", ke2);

// tanpa email pembeli: diam; admin tetap dikabari
const tanpa = await pesan((await repo.listUlarPublik()).filter((u) => u.status.kode === "ready")[0].slug, { email: null });
let jumlah = berkas().length;
assert.equal(await kirimNotif("pesanan_dibuat", tanpa), false);
assert.equal(berkas().length, jumlah);
await notifPesananBaru((await penyimpan.orderById(tanpa)).kode);
assert.equal(berkas().length, jumlah + 1);
console.log("OK jadwal kedaluwarsa dan pesanan tanpa email");

console.log("Hasil:", hasil);
