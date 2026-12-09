import "server-only";
import { adaSupabase } from "./index-mode";
import { bacaJson } from "./mock-store";
import { klienServis } from "./supabase-servis";
import { penyimpanMock } from "./transaksi-mock";
import { susunAlamat, type AkunAdmin } from "../hitung/akun-admin";
import type { Order } from "../hitung/types";
import { labelStatus } from "../hitung/label";
import { dpDiterima, statusOrder, sudahLunas } from "../hitung/status";
import { penyimpan } from "./penyimpan";

/**
 * Daftar akun pembeli untuk admin. HANYA dipanggil dari halaman/aksi yang sudah memanggil requireAdmin().
 * Supabase: data akun dari Auth dibaca lewat service role di server (tidak pernah ke klien); admin tidak ikut daftar.
 * Mock: .data/mock-akun.json. Password/hash tidak pernah dibaca ke sini.
 */
const BATAS_AKUN = 5000;

interface AkunMentah { id: string; nama: string; email: string; hp: string; alamat: string; lewat: "email" | "google"; dibuat_pada: string; masuk_terakhir: string | null }

async function akunMentah(): Promise<AkunMentah[]> {
  if (!adaSupabase) {
    const s = await bacaJson<{ akun: { id: string; email: string; nama: string; penyedia: "email" | "google"; profil: Record<string, string> | null; dibuat_pada: string; masuk_terakhir?: string | null }[] }>("akun", () => ({ akun: [] }));
    return s.akun.map((u) => ({ id: u.id, nama: u.nama, email: u.email, hp: u.profil?.hp ?? "", alamat: susunAlamat(u.profil), lewat: u.penyedia, dibuat_pada: u.dibuat_pada, masuk_terakhir: u.masuk_terakhir ?? null }));
  }
  const db = klienServis();
  const [{ data: admin }, { data: profil }] = await Promise.all([
    db.from("admin_pengguna").select("user_id"),
    db.from("pembeli").select("*"),
  ]);
  const adminId = new Set((admin ?? []).map((a) => a.user_id as string));
  const p = new Map((profil ?? []).map((x) => [x.user_id as string, x as Record<string, string>]));
  const hasil: AkunMentah[] = [];
  for (let halaman = 1; hasil.length < BATAS_AKUN; halaman++) {
    const { data, error } = await db.auth.admin.listUsers({ page: halaman, perPage: 200 });
    if (error) throw new Error(error.message);
    for (const u of data.users) {
      if (adminId.has(u.id)) continue;
      const m = u.user_metadata ?? {};
      const nama = p.get(u.id)?.nama || String(m.nama ?? m.full_name ?? m.name ?? "");
      const provider = u.app_metadata?.provider;
      hasil.push({ id: u.id, nama, email: u.email ?? "", hp: p.get(u.id)?.hp ?? "", alamat: susunAlamat(p.get(u.id)), lewat: provider === "google" ? "google" : "email", dibuat_pada: u.created_at, masuk_terakhir: u.last_sign_in_at ?? null });
    }
    if (data.users.length < 200) break;
  }
  return hasil;
}

async function semuaOrder(): Promise<Order[]> {
  if (!adaSupabase) return penyimpanMock.semuaOrder();
  const { data, error } = await klienServis().from("orders").select("*").not("akun_id", "is", null);
  if (error) throw new Error(error.message);
  return (data ?? []) as Order[];
}

export interface PesananAkunAdmin { id: string; kode: string; tipe: string; label: string; status: string; namaUlar: string; total: number; dibuat_pada: string; lunas: boolean }

export const repoAkunAdmin = {
  async daftar(): Promise<AkunAdmin[]> {
    const [akun, orders] = await Promise.all([akunMentah(), semuaOrder()]);
    const jumlah = new Map<string, number>();
    for (const o of orders) if (o.akun_id) jumlah.set(o.akun_id, (jumlah.get(o.akun_id) ?? 0) + 1);
    return akun.map((a) => ({ ...a, jumlahPesanan: jumlah.get(a.id) ?? 0 }));
  },

  async satu(id: string): Promise<AkunAdmin | null> {
    return (await this.daftar()).find((a) => a.id === id) ?? null;
  },

  async pesanan(id: string): Promise<PesananAkunAdmin[]> {
    const orders = (await semuaOrder()).filter((o) => o.akun_id === id);
    if (!orders.length) return [];
    const { repo } = await import("./index");
    const ular = new Map((await repo.listUlarAdmin()).map((u) => [u.id, u.nama]));
    const baris = await Promise.all(orders.map(async (o) => {
      const ps = await penyimpan.paymentsOf(o.id);
      const st = statusOrder(o, ps);
      return { id: o.id, kode: o.kode, tipe: o.tipe, status: st, label: labelStatus(st, { tipe: o.tipe, lunas: sudahLunas(ps), dpDiterima: dpDiterima(ps) }), namaUlar: ular.get(o.snake_id) ?? "Ular dihapus", total: o.total, dibuat_pada: o.dibuat_pada, lunas: sudahLunas(ps) };
    }));
    return baris.sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada));
  },
};
