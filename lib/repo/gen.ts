import "server-only";
import { createClient } from "@supabase/supabase-js";
import seed from "../gen/data/genes.json";
import type { AturanPasangan, DataGen, Gen, Risiko } from "../gen/tipe";
import { adaSupabase } from "./index";
import { bacaJson, tulisJson } from "./mock-store";

/**
 * Repository kalkulator gen (kelompok B). Berkas sendiri per domain (PEMBAGIAN-KERJA §1.4):
 * mock = .data/mock-gen.json (diisi dari lib/gen/data/genes.json, hasil `node scripts/impor-gen.mjs`),
 * Supabase = tabel genes + pairing_rules (migrasi 0020–0022; anon boleh baca).
 */
export interface GenRepo {
  ambilDataGen(): Promise<DataGen>;
  /** dipakai kelompok F (admin kelola dataset gen) */
  simpanDataGen(data: DataGen): Promise<void>;
}

const awal = () => seed as unknown as DataGen;

const mockGen: GenRepo = {
  ambilDataGen: () => bacaJson<DataGen>("gen", awal),
  simpanDataGen: (data) => tulisJson("gen", data),
};

type BarisGen = {
  id: string; nama: string; tipe_pewarisan: string; kompleks_alel: string | null; catatan_risiko: string | null;
  alias: string[]; tipe_status: string | null; tipe_pasti: boolean; lokus: string | null; sama_dengan: string | null;
  allelic: string[]; super_nama: string | null; super_catatan: string | null; super_sama_visual: boolean; super_belum_pasti: boolean;
  lethal_info: "ya" | "tidak" | "tidak diketahui"; masalah_kesehatan: string | null; ciri_visual: string | null;
  catatan: string | null; konflik: string[]; status_data: "ok" | "cek"; sumber_list: string[];
};
type BarisAturan = { gen_a: string; gen_b: string; catatan: string | null; hasil: { nama: string | null; risiko: Risiko | null; sumber: string[] } | null };

const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const supabaseGen: GenRepo = {
  async ambilDataGen() {
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const [g, a] = await Promise.all([db.from("genes").select("*").order("nama"), db.from("pairing_rules").select("*")]);
    if (g.error) throw g.error;
    if (a.error) throw a.error;
    const baris = g.data as BarisGen[];
    const namaDari = new Map(baris.map((x) => [x.id, x.nama]));
    const genes: Gen[] = baris.map((x) => ({
      id: slug(x.nama), nama: x.nama, alias: x.alias ?? [], tipe: x.tipe_pewarisan as Gen["tipe"], tipeStatus: x.tipe_status ?? "tidak_diketahui",
      tipePasti: x.tipe_pasti, kompleks: x.kompleks_alel, lokus: x.lokus ?? x.kompleks_alel ?? x.nama, samaDengan: x.sama_dengan, allelic: x.allelic ?? [],
      superNama: x.super_nama, superCatatan: x.super_catatan, superSamaVisual: x.super_sama_visual, superBelumPasti: x.super_belum_pasti,
      lethal: x.lethal_info === "ya" ? true : x.lethal_info === "tidak" ? false : null, masalahKesehatan: x.masalah_kesehatan,
      catatanRisiko: x.tipe_pasti ? null : x.catatan_risiko, ciriVisual: x.ciri_visual, catatan: x.catatan, konflik: x.konflik ?? [],
      statusData: x.status_data, sumber: x.sumber_list ?? [],
    }));
    const aturan: AturanPasangan[] = (a.data as BarisAturan[]).flatMap((r) => {
      const na = namaDari.get(r.gen_a), nb = namaDari.get(r.gen_b);
      return na && nb ? [{ a: na, b: nb, nama: r.hasil?.nama ?? null, risiko: r.hasil?.risiko ?? null, catatan: r.catatan, sumber: r.hasil?.sumber ?? [] }] : [];
    });
    return { versi: "supabase", genes, aturan, catatanUmum: (seed as unknown as DataGen).catatanUmum };
  },
  async simpanDataGen() {
    throw new Error("Penyimpanan dataset gen ke Supabase dibuat oleh kelompok F (admin kelola gen).");
  },
};

export const genRepo: GenRepo = adaSupabase ? supabaseGen : mockGen;
