import { formatWaktu } from "@/lib/format";

const JUDUL: Record<string, string> = {
  dibuat: "Pesanan dibuat", bukti_masuk: "Bukti pembayaran masuk", acc: "Pembayaran dikonfirmasi", ditolak: "Bukti ditolak",
  dikemas: "Sedang dikemas", dikirim: "Dikirim", selesai: "Selesai", batal: "Dibatalkan", kedaluwarsa: "Kedaluwarsa",
  retur: "Retur / klaim garansi", refund: "Refund diproses", tagihan: "Link tagihan dibuat",
};

/** Ongkir tambahan memakai jenis event yang sama dengan pembayaran biasa; judulnya dibedakan dari catatan. */
function judul(jenis: string, catatan: string | null) {
  if (!catatan || !/^(Bukti )?[Oo]ngkir tambahan/.test(catatan)) return JUDUL[jenis] ?? jenis;
  if (jenis === "tagihan") return catatan.endsWith("dibatalkan") && !catatan.includes(":") ? "Ongkir tambahan dibatalkan" : "Ongkir tambahan diminta";
  if (jenis === "bukti_masuk") return "Bukti ongkir tambahan masuk";
  if (jenis === "acc") return "Ongkir tambahan dikonfirmasi";
  if (jenis === "ditolak") return "Bukti ongkir tambahan ditolak";
  return JUDUL[jenis] ?? jenis;
}

/** Riwayat vertikal (DESIGN §3.14): garis sand, titik terbaru mocha-900 dengan cincin linen. */
export function Timeline({ events }: { events: { jenis: string; catatan: string | null; dibuat_pada: string }[] }) {
  const urut = [...events].sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada));
  return (
    <ol className="relative">
      {urut.map((e, i) => (
        <li key={`${e.jenis}${e.dibuat_pada}${i}`} className="relative pb-6 pl-7 last:pb-0">
          {i < urut.length - 1 && <span className="absolute left-[5px] top-3 h-full w-0.5 bg-sand" aria-hidden />}
          <span className={`absolute left-0 top-1.5 h-3 w-3 rounded-full ${i === 0 ? "bg-mocha-900 ring-4 ring-linen" : "bg-sand"}`} aria-hidden />
          <p className="text-[15px] font-medium">{judul(e.jenis, e.catatan)}</p>
          <p className="text-[13px] text-mocha-700">{formatWaktu(e.dibuat_pada)}</p>
          {e.catatan && e.jenis !== "dibuat" && <p className="mt-1 text-sm text-mocha-700">{e.catatan}</p>}
        </li>
      ))}
    </ol>
  );
}
