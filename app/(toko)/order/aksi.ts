"use server";
import { after } from "next/server";
import { z } from "zod";
import { notifPesananBaru } from "@/lib/email/notif-order";
import { cekDiskon, rapikanKode } from "@/lib/hitung/diskon";
import { repoDiskon } from "@/lib/repo/diskon";
import { repoAkun } from "@/lib/repo/akun";
import { batasi, hashIp, ipKlien } from "@/lib/repo/ratelimit";
import { repoTransaksi } from "@/lib/repo/transaksi";
import type { Hasil } from "@/lib/repo/transaksi-types";

const Skema = z.object({
  slug: z.string().min(1).max(100),
  tipe: z.enum(["order", "booking", "po"]),
  nama: z.string().trim().min(2, "Isi nama lengkap").max(80),
  hp: z.string().trim().min(8, "Isi nomor HP").max(20),
  email: z.string().trim().email("Isi email yang benar").max(120),
  jalan: z.string().trim().min(5, "Isi nama jalan dan nomor rumah").max(160),
  rt: z.string().trim().regex(/^\d{1,3}$/, "RT angka"),
  rw: z.string().trim().regex(/^\d{1,3}$/, "RW angka"),
  kecamatan: z.string().trim().min(2, "Pilih kecamatan").max(80),
  kelurahan: z.string().trim().min(2, "Pilih kelurahan/desa").max(80),
  kota: z.string().trim().min(2, "Isi kota/kabupaten").max(80),
  kode_pos: z.string().trim().regex(/^\d{5}$/, "Kode pos 5 angka"),
  provinsi: z.string().trim().min(2, "Pilih wilayah pengiriman").max(60),
  dp_persen: z.number().int().min(1).max(100).nullable().optional(),
  kode_diskon: z.string().trim().max(30).nullable().optional(),
});
export type InputForm = z.infer<typeof Skema>;

/** Membuat order/booking/PO (PRD halaman 7–8). Semua angka dihitung ulang di server. */
export async function buatPesanan(input: InputForm): Promise<Hasil<{ kode: string }>> {
  const p = Skema.safeParse(input);
  if (!p.success) {
    const i = p.error.issues[0];
    return { ok: false, error: i.message, field: String(i.path[0] ?? "") };
  }
  const ip = await ipKlien();
  if (!batasi(`buat:${ip}`, 6, 600)) return { ok: false, error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." };
  const { jalan, rt, rw, kecamatan, kelurahan, ...sisa } = p.data;
  // satu kolom `alamat` tetap dipakai di seluruh sistem (admin, WA, resi); disusun dari bagian-bagiannya
  const alamat = `${jalan}, RT ${rt}/RW ${rw}, Kel. ${kelurahan}, Kec. ${kecamatan}`;
  const hasil = await repoTransaksi.buat({ ...sisa, alamat, ipHash: hashIp(ip) });
  if (hasil.ok) {
    await repoAkun.catatPesanan(hasil.kode, p.data); // S6: data tersimpan ke akun
    const { kode } = hasil;
    after(() => notifPesananBaru(kode));
  }
  return hasil;
}

/** Pratinjau potongan di form. Pesanan tetap memeriksa ulang kodenya saat dibuat. */
export async function cekKodeDiskon(slug: string, kode: string): Promise<Hasil<{ kode: string; potongan: number }>> {
  const bersih = rapikanKode(String(kode)).slice(0, 30);
  if (!bersih) return { ok: false, error: "Isi kode diskonnya" };
  if (!batasi(`diskon:${await ipKlien()}`, 15, 600)) return { ok: false, error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." };
  const info = await repoTransaksi.infoForm(String(slug).slice(0, 100));
  if (!info) return { ok: false, error: "Ular tidak ditemukan" };
  const k = await repoDiskon.cari(bersih);
  const c = cekDiskon(k, k?.terpakai ?? 0, info.ular.harga);
  return c.ok ? { ok: true, kode: bersih, potongan: c.potongan } : c;
}
