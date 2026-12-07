import Link from "next/link";
import { formatWaktu } from "@/lib/format";
import { sesiPembeli } from "@/lib/repo/akun";
import { repoTransaksi } from "@/lib/repo/transaksi";
import type { FotoMakanView } from "@/lib/repo/transaksi-types";

/** Foto makan untuk pemilik booking (S4). Berkasnya hanya keluar lewat route yang mengecek akun. */
export function DaftarFotoMakan({ foto }: { foto: FotoMakanView[] }) {
  return (
    <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {foto.map((f) => (
        <li key={f.id}>
          <a href={`/api/akun/foto-makan/${f.id}`} target="_blank" rel="noreferrer" aria-label="Buka foto ukuran penuh">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/akun/foto-makan/${f.id}`} alt={f.keterangan || "Foto ular saat diberi makan"} loading="lazy" className="aspect-square w-full rounded-[18px] border border-sand object-cover" />
          </a>
          <p className="mt-1.5 text-[13px] text-mocha-700">{formatWaktu(f.dibuat_pada)}</p>
          {f.keterangan && <p className="break-words text-[15px]">{f.keterangan}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Beranda: muncul hanya bila yang masuk punya booking berjalan dengan foto makan. */
export async function FotoMakanBeranda() {
  const s = await sesiPembeli();
  const booking = s ? await repoTransaksi.fotoMakanAkun(s.id) : [];
  if (!booking.length) return null;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-12 lg:px-10" aria-labelledby="judul-makan">
      <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">Booking kamu</p>
      <h2 id="judul-makan" className="mt-2 font-display text-[34px] font-medium leading-[.95] lg:text-[48px]">Foto makan</h2>
      {booking.map((b) => (
        <div key={b.kode} className="mt-5 rounded-[22px] border border-sand bg-putih-hangat p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-2xl font-semibold">{b.namaUlar}</h3>
            <Link href={`/pesanan/${b.kode}`} className="text-sm font-medium underline underline-offset-4">Lihat pesanan</Link>
          </div>
          <DaftarFotoMakan foto={b.foto.slice(0, 4)} />
        </div>
      ))}
    </section>
  );
}
