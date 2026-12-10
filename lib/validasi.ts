import { z } from "zod";
import { slugify } from "./format";
import { formatTanggal, hariIni, KATEGORI_PAKAN, MAKS_JANTAN, MAKS_PAKAN, pakanKosong, tanggalSah } from "./ular-info";

const teks = (maks: number) =>
  z.string().trim().max(maks).transform((v) => (v === "" ? null : v)).nullable().optional().transform((v) => v ?? null);

const tanggal = z
  .string()
  .trim()
  .refine((t) => t === "" || tanggalSah(t), "Tanggal tidak valid")
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional()
  .transform((v) => v ?? null);

const indukSchema = z.object({
  nama: z.string().trim().min(1, "Nama parent wajib diisi").max(80),
  morph: teks(120),
  foto_url: teks(600),
});

const pilihanPakan = (kunci: "asf" | "rat" | "mencit") => {
  const k = KATEGORI_PAKAN.find((x) => x.kunci === kunci)!;
  return z
    .array(z.string().refine((u) => k.ukuran.includes(u), `Ukuran ${k.label} tidak dikenal`))
    .max(MAKS_PAKAN, `${k.label}: maksimal ${MAKS_PAKAN} ukuran`)
    .default([])
    .transform((v) => k.ukuran.filter((u) => v.includes(u))); // urut baku, tanpa duplikat
};

export const ularSchema = z
  .object({
    id: z.string().optional(),
    nama: z.string().trim().min(1, "Nama wajib diisi").max(80),
    slug: z.string().trim().max(80).optional().default(""),
    het_info: teks(120),
    jenis_kelamin: z.enum(["Jantan", "Betina", "Belum diketahui"], { message: "Pilih jenis kelamin" }),
    berat_gram: z.coerce.number({ message: "Berat wajib diisi" }).int().min(1, "Berat wajib diisi").max(20000),
    berat_diukur_pada: teks(10),
    harga: z.coerce.number({ message: "Harga wajib diisi" }).int().min(1, "Harga wajib diisi").max(1_000_000_000),
    harga_coret: z.coerce.number().int().min(1).max(1_000_000_000, "Harga coret terlalu besar").nullable().optional().transform((v) => v ?? null),
    status_dasar: z.enum(["tersedia", "po"]),
    po_estimasi_tanggal: tanggal,
    tanggal_lahir: tanggal.refine((t) => !t || t <= hariIni(), "Tanggal lahir tidak boleh di masa depan"),
    parent_betina: indukSchema.nullable().optional().transform((v) => v ?? null),
    parent_jantan: z.array(indukSchema).max(MAKS_JANTAN, `Maksimal ${MAKS_JANTAN} parent jantan`).default([]),
    pakan: z.object({ asf: pilihanPakan("asf"), rat: pilihanPakan("rat"), mencit: pilihanPakan("mencit") }).default(pakanKosong),
    pakan_jenis: z.array(z.enum(["frozen", "live"], { message: "Pilih Frozen atau Live" })).default([]).transform((v) => [...new Set(v)].sort()),
    minus_info: teks(1000),
    asal: z.enum(["CB", "WC"]).nullable().optional().transform((v) => v ?? null),
    garansi: teks(120),
    deskripsi: teks(3000),
    tampil: z.boolean(),
    unggulan_urutan: z.union([z.literal(1), z.literal(2), z.literal(3)]).nullable().optional().transform((v) => v ?? null),
    catatan_internal: teks(3000),
    modal: z.coerce.number().int().min(0).max(1_000_000_000).nullable().optional().transform((v) => v ?? null),
    media: z
      .array(
        z.object({
          tipe: z.enum(["foto", "video"]),
          url: z.string().min(1).max(600),
          poster_url: z.string().max(600).nullable().optional().transform((v) => v ?? null),
        }),
      )
      .max(30),
  })
  .superRefine((v, ctx) => {
    if (v.harga_coret !== null && v.harga_coret <= v.harga)
      ctx.addIssue({ code: "custom", path: ["harga_coret"], message: "Harga coret harus lebih besar dari harga asli. Kosongkan bila tidak promo." });
    if (v.status_dasar === "po" && !v.po_estimasi_tanggal)
      ctx.addIssue({ code: "custom", path: ["po_estimasi_tanggal"], message: "Tanggal estimasi wajib diisi untuk ular PO" });
    if (v.media.filter((m) => m.tipe === "video").length > 2)
      ctx.addIssue({ code: "custom", path: ["media"], message: "Maksimal 2 video per ular" });
  })
  // po_estimasi (teks, dipakai label status & form pesanan) selalu diturunkan dari tanggalnya
  .transform((v) => ({ ...v, morph: v.nama, slug: slugify(v.slug || v.nama), po_estimasi: v.po_estimasi_tanggal ? formatTanggal(v.po_estimasi_tanggal) : null }));

export type UlarTervalidasi = z.output<typeof ularSchema>;
