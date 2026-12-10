import "server-only";
import { cache } from "react";
import {
  bookingBatas, dpValid, hampirJatuhTempo, hitungDP, MAKS_FOTO_MAKAN, mingguDariFoto, rincianTagihan, sisaHari, tambahJam,
} from "../hitung/biaya";
import { cekDiskon } from "../hitung/diskon";
import { buatKodeLacak, buatTokenTagihan, normalisasiHP, normalisasiKode, samarkanHP } from "../hitung/kode";
import { labelStatus, penjelasanStatus } from "../hitung/label";
import { cariTarif, hitungOngkir } from "../hitung/ongkir";
import type { PulauKunci } from "../hitung/pulau";
import { aksiAdmin, dpDiterima, jenisBayarBerikut, statusOrder, sudahLunas, tokenTagihanBerlaku, totalDibayar } from "../hitung/status";
import * as T from "../hitung/transisi";
import type { HasilTransisi, Order, OngkirTambahan, Payment, PengaturanTransaksi, Region } from "../hitung/types";
import { hapusBerkas } from "./bukti";
import { repoDiskon } from "./diskon";
import { adaSupabase } from "./index-mode";
import { penyimpan } from "./penyimpan";
import { repoPengaturan } from "./pengaturan";
import { klienServis } from "./supabase-servis";
import type {
  Biaya, BarisTransaksi, DetailAdmin, FotoMakanView, Hasil, HasilTagihan, HasilTambahan, InputBuat, LacakView, RingkasUlar, TabTransaksi, TagihanView,
} from "./transaksi-types";

/** Layanan transaksi (PRD §5): satu pintu untuk pembeli dan admin. Aturan hitung di lib/hitung, penyimpanan di adapter. */
const MAKS_MENUNGGU = 2;

function konteks(set: PengaturanTransaksi, sekarang = new Date()): T.Konteks {
  return { sekarang, tahanJam: set.tahan_jam, bookingMaksHari: set.booking_maks_hari };
}

async function terapkan(o: Order, h: HasilTransisi): Promise<Order> {
  if (Object.keys(h.order).length) await penyimpan.patchOrder(o.id, h.order);
  for (const e of h.events) await penyimpan.tambahEvent(o.id, e.jenis, e.catatan ?? null);
  return { ...o, ...h.order };
}

/** Menyelaraskan kolom status (salinan) dengan status turunan; kedaluwarsa dicatat sebagai event. */
async function sinkron(o: Order, payments: Payment[], sekarang = new Date()): Promise<Order> {
  const st = statusOrder(o, payments, sekarang);
  if (st === o.status) return o;
  await penyimpan.patchOrder(o.id, { status: st });
  if (st === "kedaluwarsa")
    await penyimpan.tambahEvent(o.id, "kedaluwarsa", o.tipe === "booking" && o.booking_batas ? "Masa booking berakhir tanpa pelunasan" : "Batas bayar terlewat");
  return { ...o, status: st };
}

/** cache: sekali per render, walau beberapa daftar() berjalan bersamaan (di aksi/route tetap jalan tiap dipanggil). */
const sapu = cache(async (): Promise<void> => {
  const [orders, payments] = await Promise.all([penyimpan.semuaOrder(), penyimpan.semuaPayment()]);
  const sekarang = new Date();
  for (const o of orders) {
    const st = statusOrder(o, payments.filter((p) => p.order_id === o.id), sekarang);
    if (st !== o.status) await sinkron(o, payments.filter((p) => p.order_id === o.id), sekarang);
  }
});

// ---------- ular ----------
async function ambilUlar(ids: string[]): Promise<Map<string, RingkasUlar>> {
  const peta = new Map<string, RingkasUlar>();
  if (!ids.length) return peta;
  if (adaSupabase) {
    const db = klienServis();
    const [{ data: u }, { data: m }] = await Promise.all([
      db.from("snakes").select("id,nama,slug,morph,berat_gram,harga,po_estimasi").in("id", ids),
      db.from("snake_media").select("snake_id,url,tipe,urutan,poster_url").in("snake_id", ids).order("urutan"),
    ]);
    for (const r of (u ?? []) as Omit<RingkasUlar, "foto">[]) {
      const foto = (m ?? []).find((x) => x.snake_id === r.id && x.tipe === "foto")?.url ?? null;
      peta.set(r.id, { ...r, foto });
    }
  } else {
    const { repo } = await import("./index");
    for (const u of await repo.listUlarAdmin())
      if (ids.includes(u.id)) peta.set(u.id, { id: u.id, nama: u.nama, slug: u.slug, morph: u.morph, berat_gram: u.berat_gram, harga: u.harga, po_estimasi: u.po_estimasi, foto: u.media.find((m) => m.tipe === "foto")?.url ?? null });
  }
  return peta;
}

// ---------- hitung bantu ----------
/** Hanya transaksi yang sudah berakhir, tanpa uang atau bukti yang masih menggantung. */
function halanganHapus(o: Order, payments: Payment[], tambahan: OngkirTambahan[]): string | null {
  const st = statusOrder(o, payments);
  if (!["selesai", "batal", "kedaluwarsa", "retur"].includes(st)) return "Riwayat baru bisa dihapus setelah transaksi selesai, batal, kedaluwarsa, atau retur.";
  if (aksiAdmin(o, payments).refund && !o.refund_pada) return "Tandai dulu refund sudah dikirim, baru riwayatnya bisa dihapus.";
  if (tambahan.some((t) => t.status === "menunggu_konfirmasi")) return "Cek dulu bukti ongkir tambahan yang menunggu konfirmasi.";
  return null;
}
function masihTerjual(o: Order, payments: Payment[]): boolean {
  const st = statusOrder(o, payments);
  return st !== "batal" && st !== "kedaluwarsa" && !o.kembali_ke_katalog && sudahLunas(payments);
}
function biayaDari(o: Order, payments: Payment[]): Biaya {
  const dibayar = totalDibayar(payments);
  return { diskon: o.diskon ?? 0, kodeDiskon: o.kode_diskon ?? null, harga: o.harga, ongkir: o.ongkir ?? 0, dp: o.dp_nominal, biayaMakan: o.biaya_makan, total: o.total, dibayar, sisa: Math.max(0, o.total - dibayar) };
}

function regionDari(regions: Region[], provinsi: string) {
  return regions.find((r) => r.provinsi === provinsi) ?? null;
}

/** Nominal refund otomatis: booking kedaluwarsa/batal = 0 (DP hangus); PO gagal/order batal = yang sudah dibayar; retur = nominal retur. */
export function refundDefault(o: Order, payments: Payment[]): number {
  const bayar = totalDibayar(payments);
  if (o.status === "retur") return o.refund_nominal ?? bayar;
  if (o.tipe === "booking" && (o.status === "kedaluwarsa" || o.status === "batal")) return 0; // DP hangus
  return bayar; // batal / PO gagal: DP utuh
}

/** Tambah ongkir (S3): hanya setelah pembayaran berhasil (lunas) dan transaksi belum batal/retur/kedaluwarsa. */
export function bolehTambahOngkir(o: Order, payments: Payment[]): boolean {
  return sudahLunas(payments) && !["batal", "retur", "kedaluwarsa"].includes(statusOrder(o, payments));
}

/** Foto makan hanya selama booking berjalan: DP diterima, belum lunas, tidak ada bukti yang sedang dicek. */
export function bolehFotoMakan(o: Order, payments: Payment[]): boolean {
  return o.tipe === "booking" && dpDiterima(payments) && !sudahLunas(payments) && statusOrder(o, payments) === "dibayar";
}

export interface FormInfo {
  ular: { id: string; nama: string; slug: string; morph: string; foto: string | null; harga: number; berat_gram: number; status: string; po_estimasi: string | null };
  pengaturan: Pick<PengaturanTransaksi, "dp_opsi" | "po_dp_persen" | "biaya_makan_mingguan" | "booking_maks_hari" | "tahan_jam" | "wa" | "ongkir_mode">;
  wilayah: { provinsi: string; pulau: PulauKunci; tarif: number | null }[];
}

export const repoTransaksi = {
  // =============== PEMBELI ===============
  /** Data untuk form Order/PO/Booking dan cek ongkir di Detail ular. null = ular tidak ada. */
  async infoForm(slug: string): Promise<FormInfo | null> {
    const { repo } = await import("./index");
    const [u, set, regions, tarif] = await Promise.all([repo.getUlarPublik(slug), repoPengaturan.get(), repoPengaturan.regions(), repoPengaturan.tarif()]);
    if (!u) return null;
    return {
      ular: { id: u.id, nama: u.nama, slug: u.slug, morph: u.morph, foto: u.media.find((m) => m.tipe === "foto")?.url ?? null, harga: u.harga, berat_gram: u.berat_gram, status: u.status.kode, po_estimasi: u.po_estimasi },
      pengaturan: { dp_opsi: set.dp_opsi, po_dp_persen: set.po_dp_persen, biaya_makan_mingguan: set.biaya_makan_mingguan, booking_maks_hari: set.booking_maks_hari, tahan_jam: set.tahan_jam, wa: set.wa, ongkir_mode: set.ongkir_mode },
      wilayah: regions.map((r) => ({ provinsi: r.provinsi, pulau: r.pulau, tarif: cariTarif(tarif, r, set.ongkir_mode) })),
    };
  },

  async buat(input: InputBuat): Promise<Hasil<{ kode: string }>> {
    const info = await this.infoForm(input.slug);
    if (!info) return { ok: false, error: "Ular tidak ditemukan" };
    const u = info.ular, set = info.pengaturan;
    const bisa = input.tipe === "po" ? u.status === "po" : u.status === "ready";
    if (!bisa) return { ok: false, error: "Ular ini sudah tidak tersedia untuk dipesan. Lihat ular lain di katalog." };
    const hp = normalisasiHP(input.hp);
    if (!hp) return { ok: false, error: "Nomor HP tidak valid. Pakai format 08… atau 62…", field: "hp" };
    const w = info.wilayah.find((x) => x.provinsi === input.provinsi);
    if (!w) return { ok: false, error: "Pilih wilayah pengiriman", field: "provinsi" };
    if (w.tarif === null) return { ok: false, error: "Ongkir ke wilayah ini belum diatur. Tanyakan ongkir via WA.", field: "provinsi" };

    let dpPersen: number | null = null, dpNominal: number | null = null;
    if (input.tipe !== "order") {
      if (input.dp_persen == null || !dpValid(input.dp_persen, set.dp_opsi)) return { ok: false, error: "Pilih besar DP", field: "dp_persen" };
      dpPersen = input.dp_persen;
    }
    let diskon = 0, diskonId: string | null = null;
    if (input.kode_diskon?.trim()) {
      const k = await repoDiskon.cari(input.kode_diskon);
      const c = cekDiskon(k, k?.terpakai ?? 0, u.harga);
      if (c.ok === false) return { ok: false, error: c.error, field: "kode_diskon" };
      diskon = c.potongan;
      diskonId = k!.id;
    }
    const harga = u.harga - diskon;
    if (dpPersen !== null) dpNominal = hitungDP(harga, dpPersen);

    const ongkir = hitungOngkir(u.berat_gram, w.tarif);
    for (let i = 0; i < 4; i++) {
      const kode = buatKodeLacak();
      if (await penyimpan.orderByKode(kode)) continue;
      let hasil;
      try {
        hasil = await penyimpan.buat({
          snake_id: u.id, tipe: input.tipe, nama: input.nama.trim(), hp, email: input.email?.trim() || null,
          alamat: input.alamat.trim(), kota: input.kota.trim(), kode_pos: input.kode_pos.trim(),
          wilayah_mode: set.ongkir_mode, wilayah_kunci: input.provinsi, harga, diskon_id: diskonId, diskon, berat_gram: u.berat_gram,
          tarif: w.tarif, ongkir, dp_persen: dpPersen, dp_nominal: dpNominal, total: harga + ongkir,
          batas_bayar: tambahJam(new Date(), set.tahan_jam).toISOString(), kode, ip_hash: input.ipHash, maks_menunggu: MAKS_MENUNGGU,
        });
      } catch (e) {
        if (String((e as Error).message).includes("orders_kode_key")) continue;
        throw e;
      }
      if (hasil.ok) return { ok: true, kode: hasil.kode };
      if (hasil.galat === "diskon") return { ok: false, error: "Kode diskon baru saja tidak berlaku lagi. Hapus atau ganti kodenya.", field: "kode_diskon" };
      if (hasil.galat === "batas_iseng") return { ok: false, error: "Selesaikan pesanan sebelumnya dulu sebelum membuat yang baru." };
      return { ok: false, error: "Ular ini baru saja diambil pembeli lain atau sudah tidak tersedia. Data isianmu tidak hilang, lihat ular lain di katalog." };
    }
    return { ok: false, error: "Gagal membuat kode pesanan, coba lagi." };
  },

  /** Kirim bukti pembayaran. `kode` untuk DP/penuh dari halaman lacak/order; `token` untuk pelunasan dari halaman tagihan. */
  async kirimBukti(p: { kode?: string; token?: string; buktiPath: string; rekeningTujuan: string }): Promise<Hasil<{ orderId?: string }>> {
    const o = p.token ? await penyimpan.orderByToken(p.token) : p.kode ? await penyimpan.orderByKode(normalisasiKode(p.kode)) : null;
    if (!o) return { ok: false, error: "Pesanan tidak ditemukan" };
    const payments = await penyimpan.paymentsOf(o.id);
    const o2 = await sinkron(o, payments);
    const st = statusOrder(o2, payments);
    const jenis = jenisBayarBerikut(o2, payments);
    if (!jenis) return { ok: false, error: "Pesanan ini sudah lunas" };
    if (jenis === "pelunasan") {
      if (!p.token || !tokenTagihanBerlaku(o2, payments)) return { ok: false, error: "Link tagihan tidak berlaku. Hubungi admin lewat WA." };
      if (st !== "dibayar") return { ok: false, error: "Pembayaran ini sedang dicek admin" };
    } else {
      if (st === "kedaluwarsa") return { ok: false, error: "Batas waktu pembayaran sudah lewat. Hubungi admin lewat WA." };
      if (st !== "menunggu_pembayaran") return { ok: false, error: "Bukti sudah dikirim dan sedang dicek admin" };
    }
    const nominal = jenis === "penuh" ? o2.total : jenis === "dp" ? (o2.dp_nominal ?? 0) : o2.total - (o2.dp_nominal ?? 0);
    await penyimpan.tambahPayment({ order_id: o2.id, jenis, nominal, bukti_path: p.buktiPath, status: "menunggu", rekening_tujuan: p.rekeningTujuan });
    await terapkan(o2, T.buktiMasuk({ jenis }));
    return { ok: true, orderId: o2.id };
  },

  /** `akunId` = pembeli yang sedang masuk; foto makan hanya diberikan ke pemilik booking. */
  async lacak(kodeMentah: string, akunId: string | null = null): Promise<LacakView | null> {
    const o0 = await penyimpan.orderByKode(normalisasiKode(kodeMentah));
    if (!o0) return null;
    const [payments, events, set, ular, tambahan, foto] = await Promise.all([penyimpan.paymentsOf(o0.id), penyimpan.eventsOf(o0.id), repoPengaturan.get(), ambilUlar([o0.snake_id]), penyimpan.tambahanOf(o0.id), o0.tipe === "booking" ? penyimpan.fotoMakanOf(o0.id) : []]);
    const pemilik = !!akunId && o0.akun_id === akunId;
    const o = await sinkron(o0, payments);
    const st = statusOrder(o, payments);
    const lunas = sudahLunas(payments), dp = dpDiterima(payments);
    const jenis = st === "menunggu_pembayaran" ? jenisBayarBerikut(o, payments) : null;
    const tolak = [...payments].reverse().find((p) => p.status === "ditolak");
    const adaPenolakan = st === "menunggu_pembayaran" && !!tolak;
    const token = tokenTagihanBerlaku(o, payments) ? o.token_tagihan : null;
    const k = { tipe: o.tipe, lunas, dpDiterima: dp };
    return {
      kode: o.kode, tipe: o.tipe, status: st, label: labelStatus(st, k),
      penjelasan: penjelasanStatus(st, { ...k, adaTagihan: !!token, adaPenolakan }),
      ular: ular.get(o.snake_id) ?? null, biaya: biayaDari(o, payments),
      nama: o.nama, hpSamar: samarkanHP(o.hp), kota: o.kota, provinsi: o.wilayah_kunci,
      events: events.map((e) => ({ jenis: e.jenis, catatan: e.catatan, dibuat_pada: e.dibuat_pada })),
      batasBayar: st === "menunggu_pembayaran" ? o.batas_bayar : null,
      bookingBatas: o.tipe === "booking" && dp && !lunas ? o.booking_batas : null,
      sisaHari: o.tipe === "booking" && dp && !lunas && o.booking_batas ? sisaHari(o.booking_batas, new Date()) : null,
      bolehUpload: jenis, nominalUpload: jenis === "penuh" ? o.total : jenis === "dp" ? o.dp_nominal : null,
      alasanTolak: adaPenolakan ? tolak!.alasan_tolak : null, tokenTagihan: token,
      kurir: o.kurir, noResi: o.no_resi, adaFotoMakan: foto.length > 0,
      fotoMakan: pemilik ? foto.map(({ id, keterangan, dibuat_pada }) => ({ id, keterangan, dibuat_pada })) : [], rekening: set.rekening_list, wa: set.wa,
      ongkirTambahan: tambahan.filter((t) => t.status !== "dibatalkan").map((t) => ({ nominal: t.nominal, catatan: t.catatan, status: t.status, token: t.status === "menunggu_bayar" ? t.token : null, alasanTolak: t.status === "menunggu_bayar" ? t.alasan_tolak : null })),
    };
  },

  async tagihan(token: string): Promise<HasilTagihan> {
    const set = await repoPengaturan.get();
    const o0 = token.length >= 20 ? await penyimpan.orderByToken(token) : null;
    if (!o0) return { ok: false, alasan: "tidak_ditemukan", wa: set.wa };
    const payments = await penyimpan.paymentsOf(o0.id);
    const o = await sinkron(o0, payments);
    if (sudahLunas(payments)) return { ok: false, alasan: "lunas", kode: o.kode, wa: set.wa };
    if (!tokenTagihanBerlaku(o, payments)) return { ok: false, alasan: "tidak_berlaku", kode: o.kode, wa: set.wa };
    const ular = (await ambilUlar([o.snake_id])).get(o.snake_id) ?? null;
    const tolak = [...payments].reverse().find((p) => p.status === "ditolak" && p.jenis === "pelunasan");
    const menunggu = payments.some((p) => p.status === "menunggu");
    const dp = o.dp_nominal ?? 0, makan = o.biaya_makan ?? 0;
    const data: TagihanView = {
      kode: o.kode, ular, tipe: o.tipe as "booking" | "po", status: statusOrder(o, payments), menungguKonfirmasi: menunggu, lunas: false,
      alasanTolak: !menunggu && tolak ? tolak.alasan_tolak : null, bookingBatas: o.booking_batas,
      sisaHari: o.booking_batas ? sisaHari(o.booking_batas, new Date()) : null,
      rincian: {
        harga: o.harga, diskon: o.diskon ?? 0, kodeDiskon: o.kode_diskon ?? null, dp, sisaHarga: Math.max(0, o.harga - dp), ongkir: o.ongkir ?? 0, biayaMakan: makan,
        minggu: o.tipe === "booking" && set.biaya_makan_mingguan ? Math.round(makan / set.biaya_makan_mingguan) : 0, total: o.total - dp,
      },
      rekening: set.rekening_list, wa: set.wa,
    };
    return { ok: true, data };
  },

  // =============== ADMIN (pemanggil wajib lolos requireAdmin) ===============
  async daftar(tab: TabTransaksi, f: { status?: "aktif" | "selesai" | "batal" | "kedaluwarsa" | "semua"; q?: string; dari?: string; sampai?: string; tanpaUlar?: boolean } = {}): Promise<BarisTransaksi[]> {
    await sapu();
    const [orders, payments, tambahan] = await Promise.all([penyimpan.semuaOrder(), penyimpan.semuaPayment(), penyimpan.semuaTambahan()]);
    const ular = await ambilUlar(f.tanpaUlar ? [] : [...new Set(orders.map((o) => o.snake_id))]);
    const sekarang = new Date();
    const q = f.q?.trim().toLowerCase();
    const baris: BarisTransaksi[] = [];
    for (const o of orders) {
      const ps = payments.filter((p) => p.order_id === o.id);
      const st = statusOrder(o, ps, sekarang);
      const tunggu = tambahan.find((t) => t.order_id === o.id && t.status === "menunggu_konfirmasi");
      const masuk = tab === "semua" ? true : tab === "pembelian" ? o.tipe === "order" : tab === "po" ? o.tipe === "po" : tab === "booking" ? o.tipe === "booking" : st === "menunggu_konfirmasi" || !!tunggu;
      if (!masuk) continue;
      const kel = st === "selesai" ? "selesai" : st === "batal" || st === "retur" ? "batal" : st === "kedaluwarsa" ? "kedaluwarsa" : "aktif";
      // bukti ongkir tambahan bisa masuk saat pesanan sudah selesai: tetap perlu dicek
      if (f.status && f.status !== "semua" && f.status !== kel && !(tab === "menunggu" && tunggu)) continue;
      if (q && ![o.kode, o.nama, o.hp].some((x) => x.toLowerCase().includes(q))) continue;
      const tglWIB = new Date(Date.parse(o.dibuat_pada) + 7 * 3_600_000).toISOString().slice(0, 10);
      if (f.dari && tglWIB < f.dari) continue;
      if (f.sampai && tglWIB > f.sampai) continue;
      const dp = dpDiterima(ps), lunas = sudahLunas(ps), booking = o.tipe === "booking" && dp && !lunas && o.booking_batas;
      baris.push({
        id: o.id, kode: o.kode, tipe: o.tipe, status: st, label: labelStatus(st, { tipe: o.tipe, lunas, dpDiterima: dp }),
        ular: ular.get(o.snake_id) ?? null, nama: o.nama, hp: o.hp, nominal: o.total, dibayar: totalDibayar(ps), dibuat_pada: o.dibuat_pada,
        sisaHari: booking && st !== "kedaluwarsa" ? sisaHari(o.booking_batas!, sekarang) : null,
        h3: !!booking && st !== "kedaluwarsa" && hampirJatuhTempo(o.booking_batas!, sekarang),
        kedaluwarsa: st === "kedaluwarsa",
        refundBelum: aksiAdmin(o, ps, sekarang).refund && !o.refund_pada,
        menungguBukti: st === "menunggu_konfirmasi" || !!tunggu,
        bukti: (() => { const x = [...ps].reverse().find((q) => q.status === "menunggu"); if (x) return { paymentId: x.id, jenis: x.jenis, nominal: x.nominal, path: x.bukti_path, rekening: x.rekening_tujuan };
          return tunggu ? { paymentId: tunggu.id, jenis: "ongkir", nominal: tunggu.nominal, path: tunggu.bukti_path, rekening: tunggu.rekening_tujuan, tambahan: true } : null; })(),
      });
    }
    return baris.sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada));
  },

  /** Jumlah per tab (badge). */
  async hitungTab(): Promise<Record<TabTransaksi, number>> {
    const [a, b, c, d] = await Promise.all((["pembelian", "menunggu", "po", "booking"] as const).map((t) => this.daftar(t, { status: "aktif", tanpaUlar: true })));
    return { semua: 0, pembelian: a.length, menunggu: b.length, po: c.length, booking: d.length };
  },

  /** Untuk dashboard (kelompok G): semua yang perlu tindakan. */
  async perluTindakan() {
    const [menunggu, booking, kedaluwarsa, tahan, po] = await Promise.all([
      this.daftar("menunggu", { status: "aktif" }), this.daftar("booking", { status: "aktif" }),
      this.daftar("booking", { status: "kedaluwarsa" }), this.daftar("pembelian", { status: "aktif" }),
      this.daftar("po", { status: "aktif" }),
    ]);
    const sekarang = Date.now();
    const semuaOrder = await penyimpan.semuaOrder();
    const habis = [...tahan, ...po].filter((b) => b.status === "menunggu_pembayaran" && (new Date(semuaOrder.find((o) => o.id === b.id)!.batas_bayar ?? 0).getTime() - sekarang) < 6 * 3_600_000);
    return { menungguKonfirmasi: menunggu, h3: booking.filter((b) => b.h3), refundBelum: kedaluwarsa.filter((b) => b.refundBelum), tahananHabis: habis };
  },

  async detail(id: string): Promise<DetailAdmin | null> {
    const o0 = await penyimpan.orderById(id);
    if (!o0) return null;
    const [payments, events, set, regions, tarif, tambahan, petaUlar, fotoMakan] = await Promise.all([penyimpan.paymentsOf(id), penyimpan.eventsOf(id), repoPengaturan.get(), repoPengaturan.regions(), repoPengaturan.tarif(), penyimpan.tambahanOf(id),
      ambilUlar([o0.snake_id]), o0.tipe === "booking" ? penyimpan.fotoMakanOf(id) : []]);
    const o = await sinkron(o0, payments);
    const sekarang = new Date();
    const st = statusOrder(o, payments, sekarang);
    const ular = petaUlar.get(o.snake_id) ?? null;
    const aksi = aksiAdmin(o, payments, sekarang);
    const dp = dpDiterima(payments), lunas = sudahLunas(payments);
    const mingguBeku = o.biaya_makan && set.biaya_makan_mingguan ? Math.round(o.biaya_makan / set.biaya_makan_mingguan) : 0;
    let rincian: DetailAdmin["rincianTagihan"] = null;
    if (aksi.buatTagihan && ular) {
      const r = regionDari(regions, o.wilayah_kunci ?? "");
      const t = r ? cariTarif(tarif, r, set.ongkir_mode) : null;
      const berat = ular.berat_gram;
      const ongkir = t !== null ? hitungOngkir(berat, t) : (o.ongkir ?? 0);
      const bil = mingguDariFoto(fotoMakan.length);
      const beku = o.token_tagihan_dibuat !== null;
      const rt = beku
        ? rincianTagihan({ tipe: o.tipe as "booking" | "po", harga: o.harga, dp: o.dp_nominal ?? 0, ongkir: o.ongkir ?? 0, minggu: mingguBeku, perMinggu: set.biaya_makan_mingguan })
        : rincianTagihan({ tipe: o.tipe as "booking" | "po", harga: o.harga, dp: o.dp_nominal ?? 0, ongkir, minggu: bil, perMinggu: set.biaya_makan_mingguan });
      rincian = { ...rt, beratGram: beku ? (o.berat_gram_snapshot ?? berat) : berat, tarif: beku ? o.tarif_snapshot : t };
    }
    return {
      order: o, status: st, label: labelStatus(st, { tipe: o.tipe, lunas, dpDiterima: dp }), payments, events, ular, aksi, biaya: biayaDari(o, payments),
      refundDefault: refundDefault({ ...o, status: st }, payments), sisaHari: o.booking_batas && dp && !lunas && st !== "kedaluwarsa" ? sisaHari(o.booking_batas, sekarang) : null,
      h3: !!o.booking_batas && dp && !lunas && st !== "kedaluwarsa" && o.tipe === "booking" && hampirJatuhTempo(o.booking_batas, sekarang),
      linkTagihan: tokenTagihanBerlaku(o, payments) ? `/tagihan/${o.token_tagihan}` : null, rincianTagihan: rincian,
      tambahan, bolehTambahOngkir: bolehTambahOngkir(o, payments),
      halanganHapus: halanganHapus(o, payments, tambahan), hapusSembunyikanUlar: masihTerjual(o, payments),
      fotoMakan, bolehFotoMakan: bolehFotoMakan(o, payments), mingguDitagih: o.token_tagihan_dibuat ? mingguBeku : null,
    };
  },

  async acc(paymentId: string): Promise<Hasil<{ orderId?: string }>> {
    const p = await penyimpan.paymentById(paymentId);
    if (!p || p.status !== "menunggu") return { ok: false, error: "Pembayaran ini sudah diproses" };
    const o = await penyimpan.orderById(p.order_id);
    if (!o) return { ok: false, error: "Pesanan tidak ditemukan" };
    const set = await repoPengaturan.get();
    const c = konteks(set);
    await penyimpan.patchPayment(p.id, { status: "acc", dikonfirmasi_pada: c.sekarang.toISOString() });
    await terapkan(o, T.acc(o, p, c, bookingBatas));
    return { ok: true, orderId: o.id };
  },

  async tolak(paymentId: string, alasan: string): Promise<Hasil<{ orderId?: string }>> {
    if (!alasan.trim()) return { ok: false, error: "Pilih atau tulis alasan penolakan", field: "alasan" };
    const p = await penyimpan.paymentById(paymentId);
    if (!p || p.status !== "menunggu") return { ok: false, error: "Pembayaran ini sudah diproses" };
    const o = await penyimpan.orderById(p.order_id);
    if (!o) return { ok: false, error: "Pesanan tidak ditemukan" };
    const set = await repoPengaturan.get();
    await penyimpan.patchPayment(p.id, { status: "ditolak", alasan_tolak: alasan.trim(), dikonfirmasi_pada: new Date().toISOString() });
    await terapkan(o, T.tolak(p, alasan.trim(), konteks(set), tambahJam));
    return { ok: true, orderId: o.id };
  },

  async aksiStatus(id: string, aksi: "dikemas" | "selesai" | "batal" | "kembaliKatalog", catatan = ""): Promise<Hasil> {
    const o = await penyimpan.orderById(id);
    if (!o) return { ok: false, error: "Pesanan tidak ditemukan" };
    const ps = await penyimpan.paymentsOf(id);
    const a = aksiAdmin(o, ps);
    if (!a[aksi]) return { ok: false, error: "Aksi ini tidak tersedia untuk status sekarang" };
    await terapkan(o, aksi === "dikemas" ? T.dikemas() : aksi === "selesai" ? T.selesai() : aksi === "batal" ? T.batal(catatan.trim() || "Dibatalkan admin") : T.kembaliKatalog());
    return { ok: true };
  },

  async kirim(id: string, p: { kurir: string; resi: string; ongkirAktual: number | null }): Promise<Hasil> {
    if (!p.kurir.trim() || !p.resi.trim()) return { ok: false, error: "Isi kurir dan nomor resi" };
    const o = await penyimpan.orderById(id);
    if (!o) return { ok: false, error: "Pesanan tidak ditemukan" };
    if (!aksiAdmin(o, await penyimpan.paymentsOf(id)).kirim) return { ok: false, error: "Pesanan belum lunas atau sudah dikirim" };
    await terapkan(o, T.kirim({ kurir: p.kurir.trim(), resi: p.resi.trim(), ongkirAktual: p.ongkirAktual }));
    return { ok: true };
  },

  async retur(id: string, p: { alasan: string; nominal: number | null }): Promise<Hasil> {
    if (!p.alasan.trim()) return { ok: false, error: "Isi alasan retur / klaim garansi", field: "alasan" };
    const o = await penyimpan.orderById(id);
    if (!o) return { ok: false, error: "Pesanan tidak ditemukan" };
    const ps = await penyimpan.paymentsOf(id);
    if (!aksiAdmin(o, ps).retur) return { ok: false, error: "Retur hanya dari status Dikirim atau Selesai" };
    const nominal = p.nominal ?? totalDibayar(ps);
    if (nominal < 0 || nominal > totalDibayar(ps)) return { ok: false, error: "Nominal refund melebihi total yang dibayar", field: "nominal" };
    await terapkan(o, T.retur({ alasan: p.alasan.trim(), nominal }, konteks(await repoPengaturan.get())));
    return { ok: true };
  },

  async refundSelesai(id: string, nominal?: number): Promise<Hasil> {
    const o = await penyimpan.orderById(id);
    if (!o) return { ok: false, error: "Pesanan tidak ditemukan" };
    const ps = await penyimpan.paymentsOf(id);
    const o2 = await sinkron(o, ps);
    if (!aksiAdmin(o2, ps).refund) return { ok: false, error: "Tidak ada refund yang perlu ditandai" };
    const set = await repoPengaturan.get();
    const n = nominal ?? refundDefault(o2, ps);
    if (n < 0 || n > totalDibayar(ps)) return { ok: false, error: "Nominal refund tidak valid", field: "nominal" };
    await terapkan(o2, T.refundSelesai(n, konteks(set)));
    return { ok: true };
  },

  /** Buat link tagihan. `ulang`: buat token baru (lama mati). Tanpa `hitungUlang`, nominal yang sudah dibekukan dipertahankan. */
  async buatTagihan(id: string, opsi: { hitungUlang?: boolean } = {}): Promise<Hasil<{ path: string }>> {
    const o0 = await penyimpan.orderById(id);
    if (!o0) return { ok: false, error: "Pesanan tidak ditemukan" };
    const ps = await penyimpan.paymentsOf(id);
    const o = await sinkron(o0, ps);
    if (!aksiAdmin(o, ps).buatTagihan) return { ok: false, error: "Link tagihan hanya untuk booking/PO yang DP-nya sudah diterima dan belum lunas" };
    const [set, regions, tarif, ular] = await Promise.all([repoPengaturan.get(), repoPengaturan.regions(), repoPengaturan.tarif(), ambilUlar([o.snake_id])]);
    const token = buatTokenTagihan();
    const c = konteks(set);
    const beku = o.token_tagihan_dibuat !== null && !opsi.hitungUlang;
    let h: HasilTransisi;
    if (beku) {
      h = { order: { token_tagihan: token, token_tagihan_dibuat: c.sekarang.toISOString() }, events: [{ jenis: "tagihan", catatan: "Link tagihan dibuat ulang (link lama tidak berlaku)" }] };
    } else {
      const berat = ular.get(o.snake_id)?.berat_gram ?? o.berat_gram_snapshot ?? 0;
      const r = regionDari(regions, o.wilayah_kunci ?? "");
      const t = r ? cariTarif(tarif, r, set.ongkir_mode) : null;
      if (t === null) return { ok: false, error: "Tarif ongkir wilayah ini belum diisi di Pengaturan" };
      const minggu = o.tipe === "booking" ? mingguDariFoto((await penyimpan.fotoMakanOf(o.id)).length) : 0;
      const rincian = rincianTagihan({ tipe: o.tipe as "booking" | "po", harga: o.harga, dp: o.dp_nominal ?? 0, ongkir: hitungOngkir(berat, t), minggu, perMinggu: set.biaya_makan_mingguan });
      h = T.buatTagihan({ token, beratGram: berat, tarif: t, rincian }, c);
    }
    await terapkan(o, h);
    return { ok: true, path: `/tagihan/${token}` };
  },

  // ---------- ongkir tambahan (S3) ----------
  /** Admin: buat ongkir tambahan + link bayar untuk pembeli. */
  async tambahOngkir(id: string, p: { nominal: number; catatan: string }): Promise<Hasil<{ path: string }>> {
    const catatan = p.catatan.trim();
    if (!Number.isInteger(p.nominal) || p.nominal < 1 || p.nominal > 50_000_000) return { ok: false, error: "Isi nominal ongkir tambahan (angka bulat, maks Rp50.000.000)", field: "nominal" };
    if (catatan.length < 3 || catatan.length > 200) return { ok: false, error: "Isi keterangan (3–200 huruf), mis. sehari sampai atau ONS", field: "catatan" };
    const o = await penyimpan.orderById(id);
    if (!o) return { ok: false, error: "Pesanan tidak ditemukan" };
    const ps = await penyimpan.paymentsOf(id);
    if (!bolehTambahOngkir(await sinkron(o, ps), ps)) return { ok: false, error: "Ongkir tambahan hanya bisa dibuat setelah pembayaran berhasil" };
    const t = await penyimpan.buatTambahan({ order_id: id, nominal: p.nominal, catatan, token: buatTokenTagihan() });
    await penyimpan.tambahEvent(id, "tagihan", `Ongkir tambahan Rp${p.nominal.toLocaleString("id-ID")}: ${catatan}`);
    return { ok: true, path: `/ongkir/${t.token}` };
  },

  /** Admin: batalkan ongkir tambahan yang belum dibayar. */
  async batalkanTambahan(tambahanId: string): Promise<Hasil> {
    const t = await penyimpan.tambahanById(tambahanId);
    if (!t || t.status !== "menunggu_bayar") return { ok: false, error: "Hanya ongkir tambahan yang belum dibayar yang bisa dibatalkan" };
    await penyimpan.patchTambahan(t.id, { status: "dibatalkan" });
    await penyimpan.tambahEvent(t.order_id, "tagihan", `Ongkir tambahan Rp${t.nominal.toLocaleString("id-ID")} dibatalkan`);
    return { ok: true };
  },

  async accTambahan(tambahanId: string): Promise<Hasil<{ orderId?: string }>> {
    const t = await penyimpan.tambahanById(tambahanId);
    if (!t || t.status !== "menunggu_konfirmasi") return { ok: false, error: "Bukti ini sudah diproses" };
    await penyimpan.patchTambahan(t.id, { status: "acc", dikonfirmasi_pada: new Date().toISOString(), alasan_tolak: null });
    await penyimpan.tambahEvent(t.order_id, "acc", `Ongkir tambahan Rp${t.nominal.toLocaleString("id-ID")} dikonfirmasi`);
    return { ok: true, orderId: t.order_id };
  },

  async tolakTambahan(tambahanId: string, alasan: string): Promise<Hasil<{ orderId?: string }>> {
    if (!alasan.trim()) return { ok: false, error: "Pilih atau tulis alasan penolakan", field: "alasan" };
    const t = await penyimpan.tambahanById(tambahanId);
    if (!t || t.status !== "menunggu_konfirmasi") return { ok: false, error: "Bukti ini sudah diproses" };
    await penyimpan.patchTambahan(t.id, { status: "menunggu_bayar", alasan_tolak: alasan.trim() });
    await penyimpan.tambahEvent(t.order_id, "ditolak", `Bukti ongkir tambahan ditolak: ${alasan.trim()}`);
    return { ok: true, orderId: t.order_id };
  },

  /** Pembeli: halaman bayar ongkir tambahan lewat token. */
  async tambahanView(token: string): Promise<HasilTambahan> {
    const set = await repoPengaturan.get();
    const t = token.length >= 20 ? await penyimpan.tambahanByToken(token) : null;
    const o = t ? await penyimpan.orderById(t.order_id) : null;
    if (!t || !o || t.status === "dibatalkan") return { ok: false, wa: set.wa };
    const ular = (await ambilUlar([o.snake_id])).get(o.snake_id) ?? null;
    return { ok: true, data: { kode: o.kode, nominal: t.nominal, catatan: t.catatan, status: t.status, alasanTolak: t.status === "menunggu_bayar" ? t.alasan_tolak : null, ular, rekening: set.rekening_list, wa: set.wa } };
  },

  /** Pembeli: kirim bukti ongkir tambahan. */
  async kirimBuktiTambahan(p: { token: string; buktiPath: string; rekeningTujuan: string }): Promise<Hasil<{ orderId?: string }>> {
    const t = await penyimpan.tambahanByToken(p.token);
    if (!t || t.status === "dibatalkan") return { ok: false, error: "Link ongkir tambahan tidak berlaku. Hubungi admin lewat WA." };
    if (t.status === "acc") return { ok: false, error: "Ongkir tambahan ini sudah lunas" };
    if (t.status === "menunggu_konfirmasi") return { ok: false, error: "Bukti sudah dikirim dan sedang dicek admin" };
    await penyimpan.patchTambahan(t.id, { status: "menunggu_konfirmasi", bukti_path: p.buktiPath, rekening_tujuan: p.rekeningTujuan, alasan_tolak: null });
    await penyimpan.tambahEvent(t.order_id, "bukti_masuk", `Bukti ongkir tambahan Rp${t.nominal.toLocaleString("id-ID")} diterima, menunggu konfirmasi`);
    return { ok: true, orderId: t.order_id };
  },

  // ---------- foto makan booking (S4) ----------
  async tambahFotoMakan(id: string, p: { path: string; keterangan: string }): Promise<Hasil> {
    const o = await penyimpan.orderById(id);
    if (!o) return { ok: false, error: "Pesanan tidak ditemukan" };
    const ps = await penyimpan.paymentsOf(id);
    if (!bolehFotoMakan(await sinkron(o, ps), ps)) return { ok: false, error: "Foto makan hanya untuk booking yang masih berjalan (DP diterima, belum lunas)" };
    const masuk = await penyimpan.tambahFotoMakan({ order_id: id, path: p.path, keterangan: p.keterangan.trim().slice(0, 200) }, MAKS_FOTO_MAKAN);
    return masuk ? { ok: true } : { ok: false, error: `Sudah ${MAKS_FOTO_MAKAN} foto (maksimal)` };
  },

  /** Mengembalikan path berkas supaya pemanggil bisa membuangnya. */
  async hapusFotoMakan(fotoId: string): Promise<Hasil<{ path: string }>> {
    const f = await penyimpan.fotoMakanById(fotoId);
    const o = f ? await penyimpan.orderById(f.order_id) : null;
    if (!f || !o) return { ok: false, error: "Foto tidak ditemukan" };
    const ps = await penyimpan.paymentsOf(o.id);
    if (!bolehFotoMakan(o, ps)) return { ok: false, error: "Booking sudah tidak berjalan, foto tidak bisa dihapus" };
    await penyimpan.hapusFotoMakan(f.id);
    return { ok: true, path: f.path };
  },

  /** Pembeli: path berkas foto, hanya bila booking itu milik akunnya. */
  async pathFotoMakan(fotoId: string, akunId: string): Promise<string | null> {
    const f = await penyimpan.fotoMakanById(fotoId);
    const o = f ? await penyimpan.orderById(f.order_id) : null;
    return f && o && o.akun_id === akunId ? f.path : null;
  },

  /** Beranda pemilik akun: foto makan dari booking yang masih berjalan, terbaru dulu. */
  async fotoMakanAkun(akunId: string): Promise<{ kode: string; namaUlar: string; foto: FotoMakanView[] }[]> {
    const milik = (await penyimpan.semuaOrder()).filter((o) => o.akun_id === akunId && o.tipe === "booking");
    const aktif: Order[] = [];
    for (const o of milik) if (["dibayar", "menunggu_konfirmasi"].includes(statusOrder(o, await penyimpan.paymentsOf(o.id)))) aktif.push(o);
    const ular = await ambilUlar(aktif.map((o) => o.snake_id));
    const hasil = await Promise.all(aktif.map(async (o) => ({
      kode: o.kode, namaUlar: ular.get(o.snake_id)?.nama ?? "Ball python",
      foto: (await penyimpan.fotoMakanOf(o.id)).reverse().map(({ id, keterangan, dibuat_pada }) => ({ id, keterangan, dibuat_pada })),
    })));
    return hasil.filter((x) => x.foto.length > 0);
  },

  /** Admin: hapus permanen riwayat satu transaksi beserta berkas buktinya. */
  async hapus(id: string): Promise<Hasil> {
    const o = await penyimpan.orderById(id);
    if (!o) return { ok: false, error: "Transaksi tidak ditemukan" };
    const [payments, tambahan, foto] = await Promise.all([penyimpan.paymentsOf(id), penyimpan.tambahanOf(id), penyimpan.fotoMakanOf(id)]);
    const halangan = halanganHapus(o, payments, tambahan);
    if (halangan) return { ok: false, error: halangan };
    // Status ular dihitung dari transaksi: tanpa ini ular terjual tampil Ready lagi.
    if (masihTerjual(o, payments)) {
      const { repo } = await import("./index");
      await repo.setTampil(o.snake_id, false);
    }
    await penyimpan.hapusOrder(id);
    const berkas = [...payments.map((p) => p.bukti_path), ...tambahan.map((t) => t.bukti_path), ...foto.map((f) => f.path)];
    await Promise.all(berkas.filter((x): x is string => !!x).map(hapusBerkas));
    return { ok: true };
  },

  async simpanCatatan(id: string, catatan: string): Promise<void> { await penyimpan.patchOrder(id, { catatan_admin: catatan.trim() || null }); },

  /** Hapus ular hanya bila belum pernah punya transaksi (dipakai chat web utama). */
  async snakeAdaTransaksi(snakeId: string): Promise<boolean> { return (await penyimpan.semuaOrder()).some((o) => o.snake_id === snakeId); },
};

