import { z } from "zod";
import { slugify } from "./format";

const teks = (maks: number) =>
  z.string().trim().max(maks).transform((v) => (v === "" ? null : v)).nullable().optional().transform((v) => v ?? null);

export const ularSchema = z
  .object({
    id: z.string().optional(),
    nama: z.string().trim().min(1, "Nama wajib diisi").max(80),
    slug: z.string().trim().max(80).optional().default(""),
    morph: z.string().trim().min(1, "Morph wajib diisi").max(120),
    het_info: teks(120),
    jenis_kelamin: z.enum(["Jantan", "Betina", "Belum diketahui"], { message: "Pilih jenis kelamin" }),
    usia: teks(40),
    berat_gram: z.coerce.number({ message: "Berat wajib diisi" }).int().min(1, "Berat wajib diisi").max(20000),
    berat_diukur_pada: teks(10),
    harga: z.coerce.number({ message: "Harga wajib diisi" }).int().min(1, "Harga wajib diisi").max(1_000_000_000),
    status_dasar: z.enum(["tersedia", "po"]),
    po_estimasi: teks(80),
    asal: z.enum(["CB", "WC"]).nullable().optional().transform((v) => v ?? null),
    garansi: teks(120),
    status_makan: teks(120),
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
    if (v.status_dasar === "po" && !v.po_estimasi)
      ctx.addIssue({ code: "custom", path: ["po_estimasi"], message: "Estimasi wajib diisi untuk ular PO" });
    if (v.media.filter((m) => m.tipe === "video").length > 2)
      ctx.addIssue({ code: "custom", path: ["media"], message: "Maksimal 2 video per ular" });
  })
  .transform((v) => ({ ...v, slug: slugify(v.slug || v.nama) }));

export type UlarTervalidasi = z.output<typeof ularSchema>;
