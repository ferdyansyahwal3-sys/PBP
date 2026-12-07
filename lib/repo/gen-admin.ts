import "server-only";
import { buangAturan, buangGen, susunAturan, susunGen, type HasilUbah, type IsianAturan, type IsianGen } from "../gen/ubah";
import { genRepo } from "./gen";
import { adaSupabase } from "./index-mode";
import { klienAdmin } from "./supabase";

/** Kelola dataset gen. Aturan perubahan di lib/gen/ubah.ts; di sini hanya disimpan. Wajib sudah requireAdmin. */
type Hasil = { ok: true } | { ok: false; error: string };

async function jalankan(ubah: (d: Awaited<ReturnType<typeof genRepo.ambilDataGen>>) => HasilUbah, keDb: (h: Extract<HasilUbah, { ok: true }>) => Promise<void>): Promise<Hasil> {
  const h = ubah(await genRepo.ambilDataGen());
  if (!h.ok) return h;
  if (adaSupabase) await keDb(h);
  else await genRepo.simpanDataGen(h.data);
  return { ok: true };
}

function cek(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

async function petaId() {
  const db = await klienAdmin();
  const { data, error } = await db.from("genes").select("id,nama");
  cek(error);
  return { db, id: new Map((data ?? []).map((g) => [g.nama as string, g.id as string])) };
}

export const simpanGen = (isi: IsianGen, namaLama: string | null) =>
  jalankan((d) => susunGen(d, isi, namaLama), async ({ gen, data }) => {
    const g = gen!;
    const { db, id } = await petaId();
    const baris = {
      nama: g.nama, tipe_pewarisan: g.tipe, kompleks_alel: g.kompleks, super_form: g.superNama, super_nama: g.superNama, lethal: g.lethal === true,
      lethal_info: g.lethal === true ? "ya" : g.lethal === false ? "tidak" : "tidak diketahui", masalah_kesehatan: g.masalahKesehatan,
      catatan_risiko: g.catatanRisiko ?? g.masalahKesehatan, sumber: g.sumber.join(" "), sumber_list: g.sumber, tipe_pasti: g.tipePasti,
      tipe_status: g.tipeStatus, lokus: g.lokus, status_data: g.statusData,
    };
    const idLama = namaLama ? id.get(namaLama) : undefined;
    cek((idLama ? await db.from("genes").update(baris).eq("id", idLama) : await db.from("genes").insert(baris)).error);
    // gen lain yang merujuk nama lama ikut diperbarui
    if (namaLama && namaLama !== g.nama)
      for (const x of data.genes.filter((x) => x.nama !== g.nama && (x.lokus === g.nama || x.samaDengan === g.nama || x.allelic.includes(g.nama))))
        cek((await db.from("genes").update({ lokus: x.lokus, sama_dengan: x.samaDengan, allelic: x.allelic }).eq("nama", x.nama)).error);
  });

export const hapusGen = (nama: string) =>
  jalankan((d) => buangGen(d, nama), async () => {
    const { db, id } = await petaId();
    const g = id.get(nama);
    if (!g) return;
    cek((await db.from("pairing_rules").delete().or(`gen_a.eq.${g},gen_b.eq.${g}`)).error);
    cek((await db.from("genes").delete().eq("id", g)).error);
  });

const filterPasangan = (a: string, b: string) => `and(gen_a.eq.${a},gen_b.eq.${b}),and(gen_a.eq.${b},gen_b.eq.${a})`;

export const simpanAturan = (isi: IsianAturan, lama: { a: string; b: string } | null) =>
  jalankan((d) => susunAturan(d, isi, lama), async ({ aturan }) => {
    const r = aturan!;
    const { db, id } = await petaId();
    const baris = { gen_a: id.get(r.a)!, gen_b: id.get(r.b)!, hasil: { nama: r.nama, risiko: r.risiko, sumber: r.sumber }, catatan: r.catatan };
    const q = lama ? await db.from("pairing_rules").update(baris).or(filterPasangan(id.get(lama.a)!, id.get(lama.b)!)) : await db.from("pairing_rules").insert(baris);
    cek(q.error);
  });

export const hapusAturan = (p: { a: string; b: string }) =>
  jalankan((d) => buangAturan(d, p), async () => {
    const { db, id } = await petaId();
    const a = id.get(p.a), b = id.get(p.b);
    if (a && b) cek((await db.from("pairing_rules").delete().or(filterPasangan(a, b))).error);
  });
