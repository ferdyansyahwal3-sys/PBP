import "server-only";
import {
  bookingBatas, dpValid, hampirJatuhTempo, hitungDP, mingguBerjalan, refundKedaluwarsa, biayaMakanSaatKedaluwarsa,
  rincianTagihan, sisaHari, tambahJam,
} from "../hitung/biaya";
import { buatKodeLacak, buatTokenTagihan, normalisasiHP, normalisasiKode, samarkanHP } from "../hitung/kode";
import { labelStatus, penjelasanStatus } from "../hitung/label";
import { cariTarif, hitungOngkir } from "../hitung/ongkir";
import { aksiAdmin, dpDiterima, jenisBayarBerikut, statusOrder, sudahLunas, tokenTagihanBerlaku, totalDibayar } from "../hitung/status";
import * as T from "../hitung/transisi";
import type { HasilTransisi, Order, Payment, PengaturanTransaksi, Region } from "../hitung/types";
import { adaSupabase } from "./index-mode";
import { penyimpan } from "./penyimpan";
import { repoPengaturan } from "./pengaturan";
import { klienServis } from "./supabase-servis";
import type {
  Biaya, BarisTransaksi, DetailAdmin, Hasil, HasilTagihan, InputBuat, LacakView, RingkasUlar, TabTransaksi, TagihanView,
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

async function sapu(): Promise<void> {
  const [orders, payments] = await Promise.all([penyimpan.semuaOrder(), penyimpan.semuaPayment()]);
  const sekarang = new Date();
  for (const o of orders) {
    const st = statusOrder(o, payments.filter((p) => p.order_id === o.id), sekarang);
    if (st !== o.status) await sinkron(o, payments.filter((p) => p.order_id === o.id), sekarang);
  }
}

// ---------- ular ----------
async function ambilUlar(ids: string[]): Promise<Map<string, RingkasUlar>> {
  const peta = new Map<string, RingkasUlar>();
  if (!ids.length) return peta;
  if (adaSupabase) {
    const db = klienServis();
    const [{ data: u }, { data: m }] = await Promise.all([
      db.from("snakes").select("id,nama,slug,morph,berat_gram,harga").in("id", ids),
      db.from("snake_media").select("snake_id,url,tipe,urutan,poster_url").in("snake_id", ids).order("urutan"),
    ]);
    for (const r of (u ?? []) as Omit<RingkasUlar, "foto">[]) {
      const foto = (m ?? []).find((x) => x.snake_id === r.id && x.tipe === "foto")?.url ?? null;
      peta.set(r.id, { ...r, foto });
    }
  } else {
    const { repo } = await import("./index");
    for (const u of await repo.listUlarAdmin())
      if (ids.includes(u.id)) peta.set(u.id, { id: u.id, nama: u.nama, slug: u.slug, morph: u.morph, berat_gram: u.berat_gram, harga: u.harga, foto: u.media.find((m) => m.tipe === "foto")?.url ?? null });
  }
  return peta;
}

// ---------- hitung bantu ----------
function biayaDari(o: Order, payments: Payment[]): Biaya {
  const dibayar = totalDibayar(payments);
  return { harga: o.harga, ongkir: o.ongkir ?? 0, dp: o.dp_nominal, biayaMakan: o.biaya_makan, total: o.total, dibayar, sisa: Math.max(0, o.total - dibayar) };
}

function regionDari(regions: Region[], provinsi: string) {
  return regions.find((r) => r.provinsi === provinsi) ?? null;
}

/** Nominal refund otomatis (PRD §5.4–5.6). */
export function refundDefault(o: Order, payments: Payment[], set: Pick<PengaturanTransaksi, "biaya_makan_mingguan" | "booking_maks_hari">): number {
  const bayar = totalDibayar(payments);
  if (o.status === "retur") return o.refund_nominal ?? bayar;
  if (o.status === "kedaluwarsa" && o.tipe === "booking") {
    const dp = payments.filter((p) => p.status === "acc" && p.jenis === "dp").reduce((a, p) => a + p.nominal, 0);
    return refundKedaluwarsa(dp, biayaMakanSaatKedaluwarsa(set.biaya_makan_mingguan, set.booking_maks_hari));
  }
  return bayar; // batal / PO gagal: DP utuh
}

export interface FormInfo {
  ular: { id: string; nama: string; slug: string; morph: string; foto: string | null; harga: number; berat_gram: number; status: string; po_estimasi: string | null };
  pengaturan: Pick<PengaturanTransaksi, "ongkir_mode" | "dp_opsi" | "po_dp_persen" | "biaya_makan_mingguan" | "booking_maks_hari" | "tahan_jam" | "wa">;
  wilayah: { provinsi: string; pulau: "jawa" | "luar_jawa"; tarif: number | null }[];
}

export const repoTransaksi = {
  // =============== PEMBELI ===============
  /** Data untuk form Order/PO/Booking dan cek ongkir di Detail ular. null = ular tidak ada. */
  async infoForm(slug: string): Promise<FormInfo | null> {
    const { repo } = await import("./index");
    const u = await repo.getUlarPublik(slug);
    if (!u) return null;
    const [set, regions, tarif] = await Promise.all([repoPengaturan.get(), repoPengaturan.regions(), repoPengaturan.tarif()]);
    return {
      ular: { id: u.id, nama: u.nama, slug: u.slug, morph: u.morph, foto: u.media.find((m) => m.tipe === "foto")?.url ?? null, harga: u.harga, berat_gram: u.berat_gram, status: u.status.kode, po_estimasi: u.po_estimasi },
      pengaturan: { ongkir_mode: set.ongkir_mode, dp_opsi: set.dp_opsi, po_dp_persen: set.po_dp_persen, biaya_makan_mingguan: set.biaya_makan_mingguan, booking_maks_hari: set.booking_maks_hari, tahan_jam: set.tahan_jam, wa: set.wa },
      wilayah: regions.map((r) => ({ provinsi: r.provinsi, pulau: r.pulau, tarif: cariTarif(tarif, set.ongkir_mode, r) })),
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
    if (input.tipe === "booking") {
      if (input.dp_persen == null || !dpValid(input.dp_persen, set.dp_opsi)) return { ok: false, error: "Pilih besar DP", field: "dp_persen" };
      dpPersen = input.dp_persen;
    } else if (input.tipe === "po") dpPersen = set.po_dp_persen;
    if (dpPersen !== null) dpNominal = hitungDP(u.harga, dpPersen);

    const ongkir = hitungOngkir(u.berat_gram, w.tarif);
    for (let i = 0; i < 4; i++) {
      const kode = buatKodeLacak();
      if (await penyimpan.orderByKode(kode)) continue;
      let hasil;
      try {
        hasil = await penyimpan.buat({
          snake_id: u.id, tipe: input.tipe, nama: input.nama.trim(), hp, email: input.email?.trim() || null,
          alamat: input.alamat.trim(), kota: input.kota.trim(), kode_pos: input.kode_pos.trim(),
          wilayah_mode: set.ongkir_mode, wilayah_kunci: input.provinsi, harga: u.harga, berat_gram: u.berat_gram,
          tarif: w.tarif, ongkir, dp_persen: dpPersen, dp_nominal: dpNominal, total: u.harga + ongkir,
          batas_bayar: tambahJam(new Date(), set.tahan_jam).toISOString(), kode, ip_hash: input.ipHash, maks_menunggu: MAKS_MENUNGGU,
        });
      } catch (e) {
        if (String((e as Error).message).includes("orders_kode_key")) continue;
        throw e;
      }
      if (hasil.ok) return { ok: true, kode: hasil.kode };
      if (hasil.galat === "batas_iseng") return { ok: false, error: "Selesaikan pesanan sebelumnya dulu sebelum membuat yang baru." };
      return { ok: false, error: "Ular ini baru saja diambil pembeli lain atau sudah tidak tersedia. Data isianmu tidak hilang, lihat ular lain di katalog." };
    }
    return { ok: false, error: "Gagal membuat kode pesanan, coba lagi." };
  },

  /** Kirim bukti pembayaran. `kode` untuk DP/penuh dari halaman lacak/order; `token` untuk pelunasan dari halaman tagihan. */
  async kirimBukti(p: { kode?: string; token?: string; buktiPath: string; rekeningTujuan: string }): Promise<Hasil> {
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
    return { ok: true };
  },

  async lacak(kodeMentah: string): Promise<LacakView | null> {
    const o0 = await penyimpan.orderByKode(normalisasiKode(kodeMentah));
    if (!o0) return null;
    const [payments, events, set, ular] = await Promise.all([penyimpan.paymentsOf(o0.id), penyimpan.eventsOf(o0.id), repoPengaturan.get(), ambilUlar([o0.snake_id])]);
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
      kurir: o.kurir, noResi: o.no_resi, rekening: set.rekening_list, wa: set.wa,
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
        harga: o.harga, dp, sisaHarga: Math.max(0, o.harga - dp), ongkir: o.ongkir ?? 0, biayaMakan: makan,
        minggu: o.tipe === "booking" && set.biaya_makan_mingguan ? Math.round(makan / set.biaya_makan_mingguan) : 0, total: o.total - dp,
      },
      rekening: set.rekening_list, wa: set.wa,
    };
    return { ok: true, data };
  },

  // =============== ADMIN (pemanggil wajib lolos requireAdmin) ===============
  async daftar(tab: TabTransaksi, f: { status?: "aktif" | "selesai" | "batal" | "kedaluwarsa" | "semua"; q?: string; dari?: string; sampai?: string } = {}): Promise<BarisTransaksi[]> {
    await sapu();
    const [orders, payments] = await Promise.all([penyimpan.semuaOrder(), penyimpan.semuaPayment()]);
    const ular = await ambilUlar([...new Set(orders.map((o) => o.snake_id))]);
    const sekarang = new Date();
    const q = f.q?.trim().toLowerCase();
    const baris: BarisTransaksi[] = [];
    for (const o of orders) {
      const ps = payments.filter((p) => p.order_id === o.id);
      const st = statusOrder(o, ps, sekarang);
      const masuk = tab === "pembelian" ? o.tipe === "order" : tab === "po" ? o.tipe === "po" : tab === "booking" ? o.tipe === "booking" : st === "menunggu_konfirmasi";
      if (!masuk) continue;
      const kel = st === "selesai" ? "selesai" : st === "batal" || st === "retur" ? "batal" : st === "kedaluwarsa" ? "kedaluwarsa" : "aktif";
      if (f.status && f.status !== "semua" && f.status !== kel) continue;
      if (q && ![o.kode, o.nama, o.hp].some((x) => x.toLowerCase().includes(q))) continue;
      if (f.dari && o.dibuat_pada.slice(0, 10) < f.dari) continue;
      if (f.sampai && o.dibuat_pada.slice(0, 10) > f.sampai) continue;
      const dp = dpDiterima(ps), lunas = sudahLunas(ps), booking = o.tipe === "booking" && dp && !lunas && o.booking_batas;
      baris.push({
        id: o.id, kode: o.kode, tipe: o.tipe, status: st, label: labelStatus(st, { tipe: o.tipe, lunas, dpDiterima: dp }),
        ular: ular.get(o.snake_id) ?? null, nama: o.nama, hp: o.hp, nominal: o.total, dibayar: totalDibayar(ps), dibuat_pada: o.dibuat_pada,
        sisaHari: booking && st !== "kedaluwarsa" ? sisaHari(o.booking_batas!, sekarang) : null,
        h3: !!booking && st !== "kedaluwarsa" && hampirJatuhTempo(o.booking_batas!, sekarang),
        kedaluwarsa: st === "kedaluwarsa",
        refundBelum: aksiAdmin(o, ps, sekarang).refund && !o.refund_pada,
        menungguBukti: st === "menunggu_konfirmasi",
      });
    }
    return baris.sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada));
  },

  /** Jumlah per tab (badge). */
  async hitungTab(): Promise<Record<TabTransaksi, number>> {
    const [a, b, c, d] = await Promise.all((["pembelian", "menunggu", "po", "booking"] as const).map((t) => this.daftar(t, { status: "aktif" })));
    return { pembelian: a.length, menunggu: b.length, po: c.length, booking: d.length };
  },

  /** Untuk dashboard (kelompok G): semua yang perlu tindakan. */
  async perluTindakan() {
    const [menunggu, booking, kedaluwarsa, tahan] = await Promise.all([
      this.daftar("menunggu", { status: "aktif" }), this.daftar("booking", { status: "aktif" }),
      this.daftar("booking", { status: "kedaluwarsa" }), this.daftar("pembelian", { status: "aktif" }),
    ]);
    const po = await this.daftar("po", { status: "aktif" });
    const sekarang = Date.now();
    const semuaOrder = await penyimpan.semuaOrder();
    const habis = [...tahan, ...po].filter((b) => b.status === "menunggu_pembayaran" && (new Date(semuaOrder.find((o) => o.id === b.id)!.batas_bayar ?? 0).getTime() - sekarang) < 6 * 3_600_000);
    return { menungguKonfirmasi: menunggu, h3: booking.filter((b) => b.h3), refundBelum: kedaluwarsa.filter((b) => b.refundBelum), tahananHabis: habis };
  },

  async detail(id: string): Promise<DetailAdmin | null> {
    const o0 = await penyimpan.orderById(id);
    if (!o0) return null;
    const [payments, events, set, regions, tarif] = await Promise.all([penyimpan.paymentsOf(id), penyimpan.eventsOf(id), repoPengaturan.get(), repoPengaturan.regions(), repoPengaturan.tarif()]);
    const o = await sinkron(o0, payments);
    const sekarang = new Date();
    const st = statusOrder(o, payments, sekarang);
    const ular = (await ambilUlar([o.snake_id])).get(o.snake_id) ?? null;
    const aksi = aksiAdmin(o, payments, sekarang);
    const dp = dpDiterima(payments), lunas = sudahLunas(payments);
    let rincian: DetailAdmin["rincianTagihan"] = null;
    if (aksi.buatTagihan && ular) {
      const r = regionDari(regions, o.wilayah_kunci ?? "");
      const t = r ? cariTarif(tarif, set.ongkir_mode, r) : null;
      const berat = ular.berat_gram;
      const ongkir = t !== null ? hitungOngkir(berat, t) : (o.ongkir ?? 0);
      const bil = o.tipe === "booking" && o.booking_mulai ? mingguBerjalan(o.booking_mulai, sekarang, set.booking_maks_hari) : 0;
      const beku = o.token_tagihan_dibuat !== null;
      const rt = beku
        ? rincianTagihan({ tipe: o.tipe as "booking" | "po", harga: o.harga, dp: o.dp_nominal ?? 0, ongkir: o.ongkir ?? 0, minggu: o.biaya_makan && set.biaya_makan_mingguan ? Math.round(o.biaya_makan / set.biaya_makan_mingguan) : 0, perMinggu: set.biaya_makan_mingguan })
        : rincianTagihan({ tipe: o.tipe as "booking" | "po", harga: o.harga, dp: o.dp_nominal ?? 0, ongkir, minggu: bil, perMinggu: set.biaya_makan_mingguan });
      rincian = { ...rt, beratGram: beku ? (o.berat_gram_snapshot ?? berat) : berat, tarif: beku ? o.tarif_snapshot : t };
    }
    return {
      order: o, status: st, label: labelStatus(st, { tipe: o.tipe, lunas, dpDiterima: dp }), payments, events, ular, aksi, biaya: biayaDari(o, payments),
      refundDefault: refundDefault({ ...o, status: st }, payments, set), sisaHari: o.booking_batas && dp && !lunas && st !== "kedaluwarsa" ? sisaHari(o.booking_batas, sekarang) : null,
      h3: !!o.booking_batas && dp && !lunas && st !== "kedaluwarsa" && o.tipe === "booking" && hampirJatuhTempo(o.booking_batas, sekarang),
      linkTagihan: tokenTagihanBerlaku(o, payments) ? `/tagihan/${o.token_tagihan}` : null, rincianTagihan: rincian,
    };
  },

  async acc(paymentId: string): Promise<Hasil> {
    const p = await penyimpan.paymentById(paymentId);
    if (!p || p.status !== "menunggu") return { ok: false, error: "Pembayaran ini sudah diproses" };
    const o = await penyimpan.orderById(p.order_id);
    if (!o) return { ok: false, error: "Pesanan tidak ditemukan" };
    const set = await repoPengaturan.get();
    const c = konteks(set);
    await penyimpan.patchPayment(p.id, { status: "acc", dikonfirmasi_pada: c.sekarang.toISOString() });
    await terapkan(o, T.acc(o, p, c, bookingBatas));
    return { ok: true };
  },

  async tolak(paymentId: string, alasan: string): Promise<Hasil> {
    if (!alasan.trim()) return { ok: false, error: "Pilih atau tulis alasan penolakan", field: "alasan" };
    const p = await penyimpan.paymentById(paymentId);
    if (!p || p.status !== "menunggu") return { ok: false, error: "Pembayaran ini sudah diproses" };
    const o = await penyimpan.orderById(p.order_id);
    if (!o) return { ok: false, error: "Pesanan tidak ditemukan" };
    const set = await repoPengaturan.get();
    await penyimpan.patchPayment(p.id, { status: "ditolak", alasan_tolak: alasan.trim(), dikonfirmasi_pada: new Date().toISOString() });
    await terapkan(o, T.tolak(p, alasan.trim(), konteks(set), tambahJam));
    return { ok: true };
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
    const n = nominal ?? refundDefault(o2, ps, set);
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
      const t = r ? cariTarif(tarif, set.ongkir_mode, r) : null;
      if (t === null) return { ok: false, error: "Tarif ongkir wilayah ini belum diisi di Pengaturan" };
      const minggu = o.tipe === "booking" && o.booking_mulai ? mingguBerjalan(o.booking_mulai, c.sekarang, set.booking_maks_hari) : 0;
      const rincian = rincianTagihan({ tipe: o.tipe as "booking" | "po", harga: o.harga, dp: o.dp_nominal ?? 0, ongkir: hitungOngkir(berat, t), minggu, perMinggu: set.biaya_makan_mingguan });
      h = T.buatTagihan({ token, beratGram: berat, tarif: t, rincian }, c);
    }
    await terapkan(o, h);
    return { ok: true, path: `/tagihan/${token}` };
  },

  async simpanCatatan(id: string, catatan: string): Promise<void> { await penyimpan.patchOrder(id, { catatan_admin: catatan.trim() || null }); },

  /** Hapus ular hanya bila belum pernah punya transaksi (dipakai chat web utama). */
  async snakeAdaTransaksi(snakeId: string): Promise<boolean> { return (await penyimpan.semuaOrder()).some((o) => o.snake_id === snakeId); },
};

