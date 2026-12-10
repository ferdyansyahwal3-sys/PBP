import "server-only";
import type { EventOrder, FotoMakan, Order, OngkirTambahan, Payment } from "../hitung/types";
import { klienServis } from "./supabase-servis";
import type { HasilBuat, ParamBuat, Penyimpan } from "./transaksi-penyimpan";

/** Adapter Supabase (service-role, lewat server). BELUM diuji pada project nyata; RPC-nya sudah diuji di PGlite. */
const gagal = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

export const penyimpanSupabase: Penyimpan = {
  async semuaOrder() { const { data, error } = await klienServis().from("orders").select("*").order("dibuat_pada", { ascending: false }); gagal(error); return (data ?? []) as Order[]; },
  async semuaPayment() { const { data, error } = await klienServis().from("payments").select("*"); gagal(error); return (data ?? []) as Payment[]; },
  async orderById(id) { const { data } = await klienServis().from("orders").select("*").eq("id", id).maybeSingle(); return (data as Order) ?? null; },
  async orderByKode(kode) { const { data } = await klienServis().from("orders").select("*").eq("kode", kode).maybeSingle(); return (data as Order) ?? null; },
  async orderByToken(token) { const { data } = await klienServis().from("orders").select("*").eq("token_tagihan", token).maybeSingle(); return (data as Order) ?? null; },
  async paymentsOf(orderId) { const { data } = await klienServis().from("payments").select("*").eq("order_id", orderId).order("dibuat_pada"); return (data ?? []) as Payment[]; },
  async paymentById(id) { const { data } = await klienServis().from("payments").select("*").eq("id", id).maybeSingle(); return (data as Payment) ?? null; },
  async eventsOf(orderId) { const { data } = await klienServis().from("order_events").select("*").eq("order_id", orderId).order("dibuat_pada"); return (data ?? []) as EventOrder[]; },

  async buat(p: ParamBuat): Promise<HasilBuat> {
    const { data, error } = await klienServis().rpc("a_buat_transaksi", { p });
    gagal(error);
    return data as HasilBuat;
  },
  async patchOrder(id, patch) { const { error } = await klienServis().from("orders").update(patch).eq("id", id); gagal(error); },
  async hapusOrder(id) { const { error } = await klienServis().from("orders").delete().eq("id", id); gagal(error); },
  async tambahPayment(p) {
    const { data, error } = await klienServis().from("payments").insert(p).select("*").single();
    gagal(error);
    return data as Payment;
  },
  async patchPayment(id, patch) { const { error } = await klienServis().from("payments").update(patch).eq("id", id); gagal(error); },
  async tambahEvent(orderId, jenis, catatan = null) {
    const { error } = await klienServis().from("order_events").insert({ order_id: orderId, jenis, catatan }); gagal(error);
  },

  async semuaTambahan() { const { data, error } = await klienServis().from("ongkir_tambahan").select("*").order("dibuat_pada"); gagal(error); return (data ?? []) as OngkirTambahan[]; },
  async tambahanOf(orderId) { const { data } = await klienServis().from("ongkir_tambahan").select("*").eq("order_id", orderId).order("dibuat_pada"); return (data ?? []) as OngkirTambahan[]; },
  async tambahanById(id) { const { data } = await klienServis().from("ongkir_tambahan").select("*").eq("id", id).maybeSingle(); return (data as OngkirTambahan) ?? null; },
  async tambahanByToken(token) { const { data } = await klienServis().from("ongkir_tambahan").select("*").eq("token", token).maybeSingle(); return (data as OngkirTambahan) ?? null; },
  async buatTambahan(p) { const { data, error } = await klienServis().from("ongkir_tambahan").insert(p).select("*").single(); gagal(error); return data as OngkirTambahan; },
  async patchTambahan(id, patch) { const { error } = await klienServis().from("ongkir_tambahan").update(patch).eq("id", id); gagal(error); },

  async fotoMakanOf(orderId) { const { data, error } = await klienServis().from("foto_makan").select("*").eq("order_id", orderId).order("dibuat_pada"); gagal(error); return (data ?? []) as FotoMakan[]; },
  async fotoMakanById(id) { const { data } = await klienServis().from("foto_makan").select("*").eq("id", id).maybeSingle(); return (data as FotoMakan) ?? null; },
  // satu admin, jadi cek jumlah lalu simpan sudah cukup
  async tambahFotoMakan(p, maks) {
    if ((await this.fotoMakanOf(p.order_id)).length >= maks) return false;
    const { error } = await klienServis().from("foto_makan").insert(p); gagal(error);
    return true;
  },
  async hapusFotoMakan(id) { const { error } = await klienServis().from("foto_makan").delete().eq("id", id); gagal(error); },
};
