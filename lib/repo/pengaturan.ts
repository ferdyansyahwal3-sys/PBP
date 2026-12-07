import "server-only";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { REGIONS } from "../hitung/regions";
import type { PengaturanTransaksi, Region, Tarif } from "../hitung/types";
import { bacaJson, tulisJson } from "./mock-store";
import { adaSupabase } from "./index-mode";
import { klienAdmin } from "./supabase";
import { klienServis } from "./supabase-servis";

/** Profil di Pengaturan admin. Dibaca terpisah supaya pengaturan lain tetap terbaca walau migrasi 0120 belum dijalankan. */
export interface Profil { nama: string; foto: string | null; pemilik: string; email: string; alamat: string; tentang: string }
const PROFIL_AWAL: Profil = { nama: "Presiden Ball Phyton", foto: null, pemilik: "", email: "", alamat: "", tentang: "" };

/** Pengaturan transaksi: rekening, WA, ongkir, DP, biaya makan, penahanan (PRD halaman 17, minimal Fase 2). */
export interface RepoPengaturan {
  get(): Promise<PengaturanTransaksi>;
  simpan(patch: Partial<PengaturanTransaksi>): Promise<void>;
  regions(): Promise<Region[]>;
  tarif(): Promise<Tarif[]>;
  simpanTarif(list: Tarif[]): Promise<void>;
  profil(): Promise<Profil>;
  simpanProfil(p: Profil): Promise<void>;
}

export const PENGATURAN_AWAL: PengaturanTransaksi = {
  wa: "6282241834495", pesan_wa_default: "Halo Presiden Ball Phyton, saya mau tanya.", instagram: null, tiktok: null,
  rekening_list: [], ongkir_mode: "pulau", dp_opsi: [30, 40, 50, 60, 70, 80, 90], po_dp_persen: 50,
  biaya_makan_mingguan: 15000, booking_maks_hari: 35, tahan_jam: 24,
};

interface StoreMock { pengaturan: PengaturanTransaksi; tarif: Tarif[]; profil?: Profil }
const muat = () => bacaJson<StoreMock>("pengaturan", () => ({ pengaturan: { ...PENGATURAN_AWAL }, tarif: [] }));

/** Mock: kontak (wa/IG/TikTok) juga disalin ke penyimpan ular supaya Beranda/Footer ikut berubah. Di Supabase satu tabel, tak perlu. */
async function salinKontakKeUlar(p: PengaturanTransaksi) {
  const file = path.join(process.cwd(), ".data", "mock-ular.json");
  try {
    const s = JSON.parse(await readFile(file, "utf8"));
    s.settings = { ...s.settings, wa: p.wa, pesan_wa_default: p.pesan_wa_default, instagram: p.instagram, tiktok: p.tiktok };
    await writeFile(file, JSON.stringify(s, null, 1));
  } catch { /* penyimpan ular belum ada: tidak perlu disalin */ }
}

const mock: RepoPengaturan = {
  async get() { return (await muat()).pengaturan; },
  async simpan(patch) {
    const s = await muat();
    s.pengaturan = { ...s.pengaturan, ...patch };
    await tulisJson("pengaturan", s);
    await salinKontakKeUlar(s.pengaturan);
  },
  async profil() { return { ...PROFIL_AWAL, ...(await muat()).profil }; },
  async simpanProfil(profil) {
    const s = await muat();
    s.profil = profil;
    await tulisJson("pengaturan", s);
  },
  async regions() { return REGIONS; },
  async tarif() { return (await muat()).tarif; },
  async simpanTarif(list) {
    const s = await muat();
    s.tarif = list;
    await tulisJson("pengaturan", s);
  },
};

const KOLOM = "rekening_list,wa,pesan_wa_default,instagram,tiktok,ongkir_mode,dp_opsi,po_dp_persen,biaya_makan_mingguan,booking_maks_hari,tahan_jam";
const supa: RepoPengaturan = {
  async get() {
    const { data } = await klienServis().from("settings").select(KOLOM).eq("id", 1).maybeSingle();
    return (data as PengaturanTransaksi | null) ?? PENGATURAN_AWAL;
  },
  async simpan(patch) {
    const { error } = await (await klienAdmin()).from("settings").update(patch).eq("id", 1);
    if (error) throw new Error(error.message);
  },
  async profil() {
    const { data } = await klienServis().from("settings").select("profil").eq("id", 1).maybeSingle();
    return { ...PROFIL_AWAL, ...(data?.profil as Partial<Profil> | null) };
  },
  async simpanProfil(p) {
    const { error } = await (await klienAdmin()).from("settings").update({ profil: p }).eq("id", 1);
    if (error) throw new Error(error.message);
  },
  async regions() {
    const { data } = await klienServis().from("regions").select("kode,provinsi,pulau").order("kode");
    return (data as Region[]) ?? [];
  },
  async tarif() {
    const { data } = await klienServis().from("shipping_rates").select("jenis,kunci,tarif_per_kg");
    return (data as Tarif[]) ?? [];
  },
  async simpanTarif(list) {
    const db = await klienAdmin();
    const { error: e1 } = await db.from("shipping_rates").delete().neq("kunci", "\u0000");
    if (e1) throw new Error(e1.message);
    if (list.length) {
      const { error } = await db.from("shipping_rates").insert(list);
      if (error) throw new Error(error.message);
    }
  },
};

export const repoPengaturan: RepoPengaturan = adaSupabase ? supa : mock;
