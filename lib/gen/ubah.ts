/** Perubahan dataset gen oleh admin. Murni (bisa diuji dengan node --test); penyimpanan di lib/repo/gen-admin.ts. */
import type { AturanPasangan, DataGen, Gen, TingkatRisiko, TipePewarisan } from "./tipe";

export interface IsianGen {
  nama: string;
  tipe: TipePewarisan;
  kompleks: string | null;
  superNama: string | null;
  lethal: boolean | null;
  risiko: string | null;
  sumber: string[];
}
export interface IsianAturan { a: string; b: string; nama: string | null; tingkat: TingkatRisiko | null; efek: string | null; catatan: string | null }

export type HasilUbah = { ok: true; data: DataGen; gen?: Gen; aturan?: AturanPasangan } | { ok: false; error: string };

const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const samaPasangan = (x: { a: string; b: string }, y: { a: string; b: string }) => (x.a === y.a && x.b === y.b) || (x.a === y.b && x.b === y.a);

export function susunGen(data: DataGen, isi: IsianGen, namaLama: string | null): HasilUbah {
  const lama = namaLama ? data.genes.find((g) => g.nama === namaLama) : undefined;
  if (namaLama && !lama) return { ok: false, error: "Gen tidak ditemukan, muat ulang halaman" };
  const nama = isi.nama.trim();
  if (!slug(nama)) return { ok: false, error: "Isi nama gen" };
  if (data.genes.some((g) => g !== lama && slug(g.nama) === slug(nama))) return { ok: false, error: `Gen "${nama}" sudah ada` };
  const tipePasti = isi.tipe !== "tidak diketahui" && isi.tipe !== "other";
  const dasar: Gen = lama ?? {
    id: "", nama, alias: [], tipe: isi.tipe, tipeStatus: "belum_diverifikasi", tipePasti, kompleks: null, lokus: nama, samaDengan: null, allelic: [],
    superNama: null, superCatatan: null, superSamaVisual: false, superBelumPasti: false, lethal: null, masalahKesehatan: null, catatanRisiko: null,
    ciriVisual: null, catatan: null, konflik: [], statusData: "cek", sumber: [],
  };
  // lokus lama dipertahankan selama kompleksnya tidak diubah (mis. Butter menumpang lokus Lesser)
  const lokus = lama && lama.kompleks === isi.kompleks && lama.lokus !== lama.nama ? lama.lokus : (isi.kompleks ?? nama);
  // satu kolom "catatan risiko" di form: ditulis ke tempat teks itu berasal
  const keCatatan = lama?.catatanRisiko ? true : lama?.masalahKesehatan ? false : !tipePasti;
  const gen: Gen = {
    ...dasar, id: slug(nama), nama, tipe: isi.tipe, tipePasti, kompleks: isi.kompleks, lokus, superNama: isi.superNama, lethal: isi.lethal,
    masalahKesehatan: keCatatan ? dasar.masalahKesehatan : isi.risiko, catatanRisiko: keCatatan ? isi.risiko : dasar.catatanRisiko, sumber: isi.sumber,
  };
  const ganti = (n: string) => (n === namaLama ? nama : n);
  const genes = lama
    ? data.genes.map((g) => (g === lama ? gen : { ...g, lokus: ganti(g.lokus), samaDengan: g.samaDengan && ganti(g.samaDengan), allelic: g.allelic.map(ganti) }))
    : [...data.genes, gen].sort((x, y) => x.nama.localeCompare(y.nama));
  const aturan = lama ? data.aturan.map((r) => ({ ...r, a: ganti(r.a), b: ganti(r.b) })) : data.aturan;
  return { ok: true, data: { ...data, genes, aturan }, gen };
}

export function buangGen(data: DataGen, nama: string): HasilUbah {
  const pemakai = data.genes.find((g) => g.samaDengan === nama);
  if (pemakai) return { ok: false, error: `Tidak bisa dihapus: ${pemakai.nama} merujuk gen ini` };
  return { ok: true, data: { ...data, genes: data.genes.filter((g) => g.nama !== nama), aturan: data.aturan.filter((r) => r.a !== nama && r.b !== nama) } };
}

export function susunAturan(data: DataGen, isi: IsianAturan, lama: { a: string; b: string } | null): HasilUbah {
  const ada = (n: string) => data.genes.some((g) => g.nama === n);
  if (!ada(isi.a) || !ada(isi.b)) return { ok: false, error: "Pilih dua gen yang ada di daftar" };
  if (isi.tingkat && !isi.efek) return { ok: false, error: "Tulis efek risikonya" };
  if (!isi.nama && !isi.tingkat && !isi.catatan) return { ok: false, error: "Isi nama hasil, risiko, atau catatan" };
  const sebelum = lama ? data.aturan.find((r) => samaPasangan(r, lama)) : undefined;
  if (data.aturan.some((r) => r !== sebelum && samaPasangan(r, isi))) return { ok: false, error: "Aturan untuk pasangan ini sudah ada" };
  const sumber = sebelum?.sumber ?? [];
  const aturan: AturanPasangan = {
    a: isi.a, b: isi.b, nama: isi.nama, catatan: isi.catatan, sumber,
    risiko: isi.tingkat ? { tingkat: isi.tingkat, efek: isi.efek!, belumPasti: sebelum?.risiko?.belumPasti ?? false, sumber: sebelum?.risiko?.sumber ?? sumber } : null,
  };
  const daftar = sebelum ? data.aturan.map((r) => (r === sebelum ? aturan : r)) : [...data.aturan, aturan];
  return { ok: true, data: { ...data, aturan: daftar }, aturan };
}

export function buangAturan(data: DataGen, p: { a: string; b: string }): HasilUbah {
  return { ok: true, data: { ...data, aturan: data.aturan.filter((r) => !samaPasangan(r, p)) } };
}
