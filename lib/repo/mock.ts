import "server-only";
import { randomUUID } from "node:crypto";
import demo from "../../supabase/demo-snakes.json";
import beranda from "../seed/beranda.json";
import { hitungStatusUlar, type TransaksiAktif } from "../status";
import { bacaJson, tulisJson } from "./mock-store";
import { ambilTransaksiAktif } from "./transaksi-aktif";
import { slugify } from "../format";
import { formatTanggal, pakanKosong } from "../ular-info";
import type { Induk, Media, Pakan, SettingsPublik, Snake, UlarAdmin, UlarInput, UlarPublik } from "../types";
import type { HasilSimpan, Repo } from "./types";

/** Repository mock: seluruh data satu berkas JSON di .data/mock.json (diabaikan git). Hanya untuk pengembangan. */
interface Store {
  snakes: Snake[];
  media: Media[];
  settings: SettingsPublik;
}

function seed(): Store {
  const snakes: Snake[] = [];
  const media: Media[] = [];
  for (const d of demo) {
    snakes.push({
      id: d.id, slug: d.slug, nama: d.nama, morph: d.morph, het_info: d.het_info,
      jenis_kelamin: d.jenis_kelamin as Snake["jenis_kelamin"], berat_gram: d.berat_gram,
      berat_diukur_pada: null, harga: d.harga, status_dasar: d.status_dasar as Snake["status_dasar"],
      tampil: d.tampil, unggulan_urutan: d.unggulan_urutan as Snake["unggulan_urutan"],
      tanggal_lahir: d.tanggal_lahir, parent_betina: d.parent_betina as Induk | null, parent_jantan: d.parent_jantan as Induk[],
      pakan: d.pakan as Pakan, pakan_jenis: [], harga_coret: null, minus_info: d.minus_info, po_estimasi_tanggal: d.po_estimasi_tanggal,
      po_estimasi: d.po_estimasi_tanggal ? formatTanggal(d.po_estimasi_tanggal) : null, asal: d.asal as Snake["asal"], garansi: d.garansi,
      deskripsi: d.deskripsi, catatan_internal: null, modal: null,
      dibuat_pada: new Date(Date.now() - d.dibuat_hari_lalu * 86_400_000).toISOString(),
    });
    d.media.forEach((url, i) =>
      media.push({ id: randomUUID(), snake_id: d.id, tipe: "foto", url, poster_url: null, urutan: i }),
    );
  }
  return {
    snakes, media,
    settings: { wa: "6282241834495", pesan_wa_default: "Halo Presiden Ball Phyton, saya mau tanya.", instagram: null, tiktok: null, tema_tampilan: "konsep3" },
  };
}

/** Data mock yang dibuat sebelum Revisi 1 belum punya field baru (field lama usia/status_makan diabaikan). */
const lengkapi = (u: Snake): Snake => ({
  ...u,
  tanggal_lahir: u.tanggal_lahir ?? null, parent_betina: u.parent_betina ?? null, parent_jantan: u.parent_jantan ?? [],
  pakan: u.pakan ?? pakanKosong(), pakan_jenis: Array.isArray(u.pakan_jenis) ? u.pakan_jenis : [], harga_coret: u.harga_coret ?? null, minus_info: u.minus_info ?? null, po_estimasi_tanggal: u.po_estimasi_tanggal ?? null,
});
const muat = async () => {
  const s = await bacaJson<Store>("ular", seed);
  s.snakes = s.snakes.map(lengkapi);
  return s;
};
const simpan = (s: Store) => tulisJson("ular", s);

function gabung(s: Store, u: Snake, tx: Map<string, TransaksiAktif[]>): UlarAdmin {
  const media = s.media.filter((m) => m.snake_id === u.id).sort((a, b) => a.urutan - b.urutan);
  return { ...u, media, status: hitungStatusUlar(u, tx.get(u.id) ?? []) };
}

function keWeb(a: UlarAdmin): UlarPublik {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { catatan_internal, modal, tampil, ...publik } = a;
  return publik;
}

function slugUnik(s: Store, dasar: string, kecualiId?: string): string {
  let slug = dasar || "ular";
  let n = 2;
  while (s.snakes.some((x) => x.slug === slug && x.id !== kecualiId)) slug = `${dasar}-${n++}`;
  return slug;
}

export const mockRepo: Repo = {
  mode: "mock",

  async getSettingsPublik() {
    const s = (await muat()).settings;
    // pratinjau dev: PBP_TEMA_UJI=konsep3|konsep4|konsep5 memaksa tema tanpa mengubah data (menjalankan dua desain berdampingan)
    const t = process.env.PBP_TEMA_UJI;
    return t === "konsep3" || t === "konsep4" || t === "konsep5" ? { ...s, tema_tampilan: t } : s;
  },
  async getKontenBeranda() {
    return bacaJson("beranda", () => beranda); // diubah dari /admin/konten
  },
  async listUlarPublik() {
    const [s, tx] = [await muat(), await ambilTransaksiAktif()];
    return s.snakes
      .filter((u) => u.tampil)
      .sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada))
      .map((u) => keWeb(gabung(s, u, tx)));
  },
  async getUlarPublik(slug) {
    const [s, tx] = [await muat(), await ambilTransaksiAktif()];
    const u = s.snakes.find((x) => x.slug === slug && x.tampil);
    return u ? keWeb(gabung(s, u, tx)) : null;
  },

  async listUlarAdmin() {
    const [s, tx] = [await muat(), await ambilTransaksiAktif()];
    return s.snakes.sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada)).map((u) => gabung(s, u, tx));
  },
  async getUlarAdmin(id) {
    const [s, tx] = [await muat(), await ambilTransaksiAktif()];
    const u = s.snakes.find((x) => x.id === id);
    return u ? gabung(s, u, tx) : null;
  },

  async simpanUlar(input: UlarInput): Promise<HasilSimpan> {
    const s = await muat();
    const slug = slugify(input.slug || input.nama);
    if (!slug) return { ok: false, error: "Slug tidak valid", field: "slug" };
    if (s.snakes.some((x) => x.slug === slug && x.id !== input.id))
      return { ok: false, error: "Slug sudah dipakai ular lain", field: "slug" };

    // satu nomor unggulan hanya untuk satu ular: memilih nomor yang sudah dipakai memindahkannya
    if (input.unggulan_urutan)
      for (const x of s.snakes) if (x.id !== input.id && x.unggulan_urutan === input.unggulan_urutan) x.unggulan_urutan = null;

    const { media, id: _id, ...kolom } = input;
    void _id;
    let id = input.id;
    const ada = id ? s.snakes.find((x) => x.id === id) : undefined;
    if (ada) Object.assign(ada, kolom, { slug });
    else {
      id = randomUUID();
      s.snakes.push({ id, ...kolom, slug, dibuat_pada: new Date().toISOString() } as Snake);
    }
    s.media = s.media.filter((m) => m.snake_id !== id);
    media.forEach((m, i) => s.media.push({ id: randomUUID(), snake_id: id!, tipe: m.tipe, url: m.url, poster_url: m.poster_url, urutan: i }));
    await simpan(s);
    return { ok: true, id: id!, slug };
  },

  async setTampil(id, tampil) {
    const s = await muat();
    const u = s.snakes.find((x) => x.id === id);
    if (u) { u.tampil = tampil; await simpan(s); }
  },
  async setStatusDasar(id, status) {
    const s = await muat();
    const u = s.snakes.find((x) => x.id === id);
    if (!u) return { ok: false, error: "Ular tidak ditemukan" };
    if (status === "po" && !u.po_estimasi) return { ok: false, error: "Isi tanggal estimasi PO di form ular dulu" };
    u.status_dasar = status;
    await simpan(s);
    return { ok: true };
  },
  async hapusUlar(id) {
    const s = await muat();
    // Fase 2: tolak bila sudah punya transaksi (PRD §5.1). Fase 1 belum ada transaksi.
    s.snakes = s.snakes.filter((x) => x.id !== id);
    s.media = s.media.filter((m) => m.snake_id !== id);
    await simpan(s);
    return { ok: true };
  },
  async duplikatUlar(id): Promise<HasilSimpan> {
    const s = await muat();
    const u = s.snakes.find((x) => x.id === id);
    if (!u) return { ok: false, error: "Ular tidak ditemukan" };
    const baru: Snake = {
      ...u, id: randomUUID(), nama: `${u.nama} (salinan)`, slug: slugUnik(s, slugify(`${u.nama} salinan`)),
      tampil: false, unggulan_urutan: null, dibuat_pada: new Date().toISOString(),
    };
    s.snakes.push(baru); // salin data tanpa media (PRD §4.3)
    await simpan(s);
    return { ok: true, id: baru.id, slug: baru.slug };
  },
};
