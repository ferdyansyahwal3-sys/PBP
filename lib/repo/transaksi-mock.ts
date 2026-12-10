import "server-only";
import { randomUUID } from "node:crypto";
import { cekDiskon, type KodeDiskon } from "../hitung/diskon";
import { ringkasAktif, statusOrder } from "../hitung/status";
import type { EventOrder, FotoMakan, Order, OngkirTambahan, Payment } from "../hitung/types";
import { bacaJson, tulisJson } from "./mock-store";
import type { Penyimpan } from "./transaksi-penyimpan";

interface Store { orders: Order[]; payments: Payment[]; events: EventOrder[]; tambahan?: OngkirTambahan[]; fotoMakan?: FotoMakan[] }
const muat = () => bacaJson<Store>("transaksi", () => ({ orders: [], payments: [], events: [], tambahan: [] }));

/** Antrean tulis dalam proses: dua permintaan bersamaan tidak saling menimpa (setara row lock untuk mode mock). */
let antre: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const jalan = antre.then(fn, fn);
  antre = jalan.catch(() => undefined);
  return jalan;
}
async function ubah<T>(fn: (s: Store) => T | Promise<T>): Promise<T> {
  return serial(async () => {
    const s = await muat();
    const r = await fn(s);
    await tulisJson("transaksi", s);
    return r;
  });
}

export const penyimpanMock: Penyimpan = {
  async semuaOrder() { return (await muat()).orders; },
  async semuaPayment() { return (await muat()).payments; },
  async orderById(id) { return (await muat()).orders.find((o) => o.id === id) ?? null; },
  async orderByKode(kode) { return (await muat()).orders.find((o) => o.kode === kode) ?? null; },
  async orderByToken(token) { return (await muat()).orders.find((o) => o.token_tagihan === token) ?? null; },
  async paymentsOf(orderId) { return (await muat()).payments.filter((p) => p.order_id === orderId); },
  async paymentById(id) { return (await muat()).payments.find((p) => p.id === id) ?? null; },
  async eventsOf(orderId) {
    return (await muat()).events.filter((e) => e.order_id === orderId).sort((a, b) => a.dibuat_pada.localeCompare(b.dibuat_pada));
  },

  buat: (p) => ubah(async (s) => {
    const sekarang = new Date();
    const pay = (id: string) => s.payments.filter((x) => x.order_id === id);
    const catat = (o: Order, jenis: EventOrder["jenis"], catatan: string) =>
      s.events.push({ id: randomUUID(), order_id: o.id, jenis, catatan, dibuat_pada: sekarang.toISOString() });
    // sapu kedaluwarsa (cermin a_sapu_kedaluwarsa)
    for (const o of s.orders) {
      if (statusOrder(o, pay(o.id), sekarang) === "kedaluwarsa" && o.status !== "kedaluwarsa") {
        o.status = "kedaluwarsa";
        catat(o, "kedaluwarsa", o.tipe === "booking" && o.booking_batas ? "Masa booking berakhir tanpa pelunasan" : "Batas bayar terlewat");
      }
    }
    if (s.orders.some((o) => o.snake_id === p.snake_id && ringkasAktif(o, pay(o.id), sekarang)))
      return { ok: false as const, galat: "tidak_tersedia" as const };
    const menunggu = s.orders.filter((o) => statusOrder(o, pay(o.id), sekarang) === "menunggu_pembayaran");
    if (menunggu.filter((o) => o.hp === p.hp).length >= p.maks_menunggu ||
        (p.ip_hash && menunggu.filter((o) => o.ip_hash === p.ip_hash).length >= p.maks_menunggu))
      return { ok: false as const, galat: "batas_iseng" as const };
    // kode diskon dicek di dalam antrean yang sama (cermin a_buat_transaksi)
    let kodeDiskon: string | null = null;
    if (p.diskon_id) {
      const k = (await bacaJson<{ kode: KodeDiskon[] }>("diskon", () => ({ kode: [] }))).kode.find((x) => x.id === p.diskon_id) ?? null;
      const terpakai = s.orders.filter((o) => o.diskon_id === p.diskon_id && !["batal", "kedaluwarsa"].includes(statusOrder(o, pay(o.id), sekarang))).length;
      const c = cekDiskon(k, terpakai, p.harga + p.diskon);
      if (!c.ok || c.potongan !== p.diskon) return { ok: false as const, galat: "diskon" as const };
      kodeDiskon = k!.kode;
    }
    const o: Order = {
      id: randomUUID(), kode: p.kode, snake_id: p.snake_id, tipe: p.tipe, status: "menunggu_pembayaran",
      nama: p.nama, hp: p.hp, email: p.email, alamat: p.alamat, kota: p.kota, kode_pos: p.kode_pos,
      wilayah_mode: p.wilayah_mode, wilayah_kunci: p.wilayah_kunci, harga: p.harga, diskon_id: p.diskon_id, kode_diskon: kodeDiskon, diskon: p.diskon,
      berat_gram_snapshot: p.berat_gram, tarif_snapshot: p.tarif, ongkir: p.ongkir,
      dp_persen: p.dp_persen, dp_nominal: p.dp_nominal, biaya_makan: null, total: p.total, batas_bayar: p.batas_bayar,
      booking_mulai: null, booking_batas: null, token_tagihan: null, token_tagihan_dibuat: null, kurir: null, no_resi: null,
      ongkir_aktual: null, refund_nominal: null, refund_pada: null, retur_alasan: null, retur_pada: null,
      catatan_admin: null, ip_hash: p.ip_hash, kembali_ke_katalog: false, dibuat_pada: sekarang.toISOString(),
    };
    s.orders.push(o);
    catat(o, "dibuat", "Pesanan dibuat, menunggu pembayaran");
    return { ok: true as const, id: o.id, kode: o.kode };
  }),

  patchOrder: (id, patch) => ubah((s) => { const o = s.orders.find((x) => x.id === id); if (o) Object.assign(o, patch); }),
  hapusOrder: (id) => ubah((s) => {
    s.orders = s.orders.filter((x) => x.id !== id);
    s.payments = s.payments.filter((x) => x.order_id !== id);
    s.events = s.events.filter((x) => x.order_id !== id);
    s.tambahan = (s.tambahan ?? []).filter((x) => x.order_id !== id);
    s.fotoMakan = (s.fotoMakan ?? []).filter((x) => x.order_id !== id);
  }),
  tambahPayment: (p) => ubah((s) => {
    const baru: Payment = { alasan_tolak: null, dikonfirmasi_pada: null, ...p, id: randomUUID(), dibuat_pada: new Date().toISOString() };
    s.payments.push(baru);
    return baru;
  }),
  patchPayment: (id, patch) => ubah((s) => { const p = s.payments.find((x) => x.id === id); if (p) Object.assign(p, patch); }),
  tambahEvent: (orderId, jenis, catatan = null) => ubah((s) => {
    s.events.push({ id: randomUUID(), order_id: orderId, jenis, catatan, dibuat_pada: new Date().toISOString() });
  }),

  async semuaTambahan() { return (await muat()).tambahan ?? []; },
  async tambahanOf(orderId) { return ((await muat()).tambahan ?? []).filter((t) => t.order_id === orderId).sort((a, b) => a.dibuat_pada.localeCompare(b.dibuat_pada)); },
  async tambahanById(id) { return ((await muat()).tambahan ?? []).find((t) => t.id === id) ?? null; },
  async tambahanByToken(token) { return ((await muat()).tambahan ?? []).find((t) => t.token === token) ?? null; },
  buatTambahan: (p) => ubah((s) => {
    const baru: OngkirTambahan = { ...p, id: randomUUID(), status: "menunggu_bayar", bukti_path: null, rekening_tujuan: null, alasan_tolak: null, dikonfirmasi_pada: null, dibuat_pada: new Date().toISOString() };
    (s.tambahan ??= []).push(baru);
    return baru;
  }),
  patchTambahan: (id, patch) => ubah((s) => { const t = (s.tambahan ?? []).find((x) => x.id === id); if (t) Object.assign(t, patch); }),

  async fotoMakanOf(orderId) { return ((await muat()).fotoMakan ?? []).filter((x) => x.order_id === orderId).sort((a, b) => a.dibuat_pada.localeCompare(b.dibuat_pada)); },
  async fotoMakanById(id) { return ((await muat()).fotoMakan ?? []).find((x) => x.id === id) ?? null; },
  tambahFotoMakan: (p, maks) => ubah((s) => {
    const daftar = (s.fotoMakan ??= []);
    if (daftar.filter((x) => x.order_id === p.order_id).length >= maks) return false;
    daftar.push({ ...p, id: randomUUID(), dibuat_pada: new Date().toISOString() });
    return true;
  }),
  hapusFotoMakan: (id) => ubah((s) => { s.fotoMakan = (s.fotoMakan ?? []).filter((x) => x.id !== id); }),
};
