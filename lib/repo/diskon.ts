import "server-only";
import { randomUUID } from "node:crypto";
import { rapikanKode, type KodeDiskon } from "../hitung/diskon";
import { statusOrder } from "../hitung/status";
import { adaSupabase } from "./index-mode";
import { bacaJson, tulisJson } from "./mock-store";
import { penyimpan } from "./penyimpan";
import { klienServis } from "./supabase-servis";

/** Kode diskon. Pemanggil dari admin wajib sudah lolos pengecekan sesi. */
export type IsiDiskon = Omit<KodeDiskon, "id" | "dibuat_pada">;
export type BarisDiskon = KodeDiskon & { terpakai: number };
export type HasilDiskon = { ok: true } | { ok: false; error: string; field?: string };

export const muatDiskonMock = () => bacaJson<{ kode: KodeDiskon[] }>("diskon", () => ({ kode: [] }));
let antre: Promise<unknown> = Promise.resolve();
function ubah<T>(fn: (s: { kode: KodeDiskon[] }) => T): Promise<T> {
  const jalan = antre.then(async () => { const s = await muatDiskonMock(); const r = fn(s); await tulisJson("diskon", s); return r; });
  antre = jalan.catch(() => undefined);
  return jalan;
}
const gagal = (e: { message: string } | null) => { if (e) throw new Error(e.message); };
const db = () => klienServis();
const GANDA: HasilDiskon = { ok: false, error: "Kode itu sudah ada", field: "kode" };

async function semuaKode(): Promise<KodeDiskon[]> {
  if (!adaSupabase) return (await muatDiskonMock()).kode;
  const { data, error } = await db().from("discount_codes").select("*"); gagal(error);
  return (data ?? []) as KodeDiskon[];
}

/** Pemakaian = pesanan yang memakai kode itu dan tidak batal/kedaluwarsa. */
async function pemakaian(): Promise<Map<string, number>> {
  const [orders, payments] = await Promise.all([penyimpan.semuaOrder(), penyimpan.semuaPayment()]);
  const hasil = new Map<string, number>();
  for (const o of orders) {
    if (!o.diskon_id) continue;
    const st = statusOrder(o, payments.filter((p) => p.order_id === o.id));
    if (st !== "batal" && st !== "kedaluwarsa") hasil.set(o.diskon_id, (hasil.get(o.diskon_id) ?? 0) + 1);
  }
  return hasil;
}

export const repoDiskon = {
  async daftar(): Promise<BarisDiskon[]> {
    const [kode, pakai] = await Promise.all([semuaKode(), pemakaian()]);
    return kode.map((k) => ({ ...k, terpakai: pakai.get(k.id) ?? 0 })).sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada));
  },

  async cari(kode: string): Promise<BarisDiskon | null> {
    const cari = rapikanKode(kode);
    return (await this.daftar()).find((k) => k.kode === cari) ?? null;
  },

  async simpan(id: string | null, isi: IsiDiskon): Promise<HasilDiskon> {
    if (adaSupabase) {
      const { error } = id ? await db().from("discount_codes").update(isi).eq("id", id) : await db().from("discount_codes").insert(isi);
      if (error?.code === "23505") return GANDA;
      gagal(error);
      return { ok: true };
    }
    return ubah((s) => {
      if (s.kode.some((k) => k.kode === isi.kode && k.id !== id)) return GANDA;
      const lama = s.kode.find((k) => k.id === id);
      if (lama) Object.assign(lama, isi);
      else s.kode.push({ ...isi, id: randomUUID(), dibuat_pada: new Date().toISOString() });
      return { ok: true };
    });
  },

  async setAktif(id: string, aktif: boolean): Promise<void> {
    if (adaSupabase) return gagal((await db().from("discount_codes").update({ aktif }).eq("id", id)).error);
    await ubah((s) => { const k = s.kode.find((x) => x.id === id); if (k) k.aktif = aktif; });
  },

  /** Pesanan lama tetap menyimpan kode dan potongannya. */
  async hapus(id: string): Promise<void> {
    if (adaSupabase) return gagal((await db().from("discount_codes").delete().eq("id", id)).error);
    await ubah((s) => { s.kode = s.kode.filter((k) => k.id !== id); });
  },
};
