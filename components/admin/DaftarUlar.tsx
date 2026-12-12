"use client";
import { ArrowUpDown, Copy, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { KabarCustomer } from "./KabarCustomer";
import type { RingkasKabar } from "@/lib/kabar";
import { KepalaHalaman } from "./KepalaHalaman";
import { duplikatUlarAksi, hapusUlarAksi, setStatusDasarAksi, setTampilAksi } from "@/app/admin/(panel)/ular/aksi";
import { formatRupiah } from "@/lib/format";
import { formatTanggal } from "@/lib/ular-info";
import type { KodeStatus, UlarAdmin } from "@/lib/types";
import { FotoKosong } from "../FotoKosong";
import { PilStatus } from "../PilStatus";
import { useToast } from "./Toast";

const STATUS = [["semua", "Semua"], ["tersedia", "Tersedia"], ["po", "PO"], ["booking", "Booking"], ["sold", "Sold"]] as const;
const KELOMPOK: Record<string, KodeStatus[]> = { tersedia: ["ready"], po: ["po", "po_dipesan"], booking: ["dibooking", "ditahan"], sold: ["sold"] };

function PilihRingkas({ ikon, aktif, children }: { ikon: React.ReactNode; aktif: boolean; children: React.ReactNode }) {
  return (
    <div className="relative flex shrink-0 items-center">
      <span className={`flex h-10 w-10 items-center justify-center rounded-full border border-sand lg:hidden ${aktif ? "d-tombolEmas" : "bg-putih-hangat text-mocha-900"}`}>{ikon}</span>
      {children}
    </div>
  );
}

export function DaftarUlar({ awal, kabar }: { awal: UlarAdmin[]; kabar?: RingkasKabar | null }) {
  const router = useRouter();
  const toast = useToast();
  const [, mulai] = useTransition();
  const [daftar, setDaftar] = useState(awal);
  const [dari, setDari] = useState(awal);
  if (dari !== awal) { setDari(awal); setDaftar(awal); } // ikut data server setelah refresh
  const [q, setQ] = useState("");
  const [fTampil, setFTampil] = useState("semua");
  const [fStatus, setFStatus] = useState("semua");
  const [urut, setUrut] = useState("terbaru");
  const [hapus, setHapus] = useState<UlarAdmin | null>(null);

  const tampil = useMemo(() => {
    const k = q.trim().toLowerCase();
    const r = daftar.filter(
      (u) =>
        (!k || u.nama.toLowerCase().includes(k) || u.morph.toLowerCase().includes(k)) &&
        (fTampil === "semua" || (fTampil === "tampil") === u.tampil) &&
        (fStatus === "semua" || KELOMPOK[fStatus].includes(u.status.kode)),
    );
    const o = { terbaru: (a: UlarAdmin, b: UlarAdmin) => b.dibuat_pada.localeCompare(a.dibuat_pada), harga: (a: UlarAdmin, b: UlarAdmin) => a.harga - b.harga, nama: (a: UlarAdmin, b: UlarAdmin) => a.nama.localeCompare(b.nama) } as const;
    // Di "Semua": yang sold selalu paling bawah. Pada urutan "Terbaru", yang masih ready naik ke atas.
    const peringkat = (u: UlarAdmin) => (fStatus !== "semua" ? 0 : u.status.kode === "sold" ? 2 : urut === "terbaru" && u.status.kode !== "ready" ? 1 : 0);
    return [...r].sort((a, b) => peringkat(a) - peringkat(b) || o[urut as keyof typeof o](a, b));
  }, [daftar, q, fTampil, fStatus, urut]);

  const ubahTampil = (u: UlarAdmin) => {
    setDaftar((d) => d.map((x) => (x.id === u.id ? { ...x, tampil: !u.tampil } : x))); // optimistis
    mulai(async () => {
      try {
        await setTampilAksi(u.id, !u.tampil);
        toast(u.tampil ? `${u.nama} disembunyikan dari katalog` : `${u.nama} tampil di katalog`);
      } catch {
        setDaftar((d) => d.map((x) => (x.id === u.id ? { ...x, tampil: u.tampil } : x)));
        toast("Gagal mengubah. Coba lagi.", true);
      }
    });
  };
  const ubahStatus = (u: UlarAdmin, status: "tersedia" | "po") =>
    mulai(async () => {
      const h = await setStatusDasarAksi(u.id, status);
      if (!h.ok) return toast(h.error ?? "Gagal", true);
      setDaftar((d) => d.map((x) => (x.id === u.id ? { ...x, status_dasar: status } : x)));
      toast("Status dasar diubah");
      router.refresh();
    });
  const salin = (u: UlarAdmin) =>
    mulai(async () => {
      const h = await duplikatUlarAksi(u.id);
      if (!h.ok) return toast(h.error, true);
      toast("Ular disalin (tersembunyi, tanpa foto)");
      router.push(`/admin/ular/${h.id}`);
    });
  const konfirmasiHapus = () => {
    const u = hapus!;
    mulai(async () => {
      const h = await hapusUlarAksi(u.id);
      if (!h.ok) return toast(h.error ?? "Gagal menghapus", true);
      setDaftar((d) => d.filter((x) => x.id !== u.id));
      setHapus(null);
      toast(`${u.nama} dihapus`);
    });
  };

  const pil = "rounded-pil border border-sand bg-putih-hangat px-4 py-2.5 text-[15px]";
  const pilih = `${pil} absolute inset-0 h-full w-full opacity-0 lg:static lg:h-[46px] lg:w-auto lg:opacity-100`;
  const aksi = "tombol-tekan flex h-8 w-8 items-center justify-center rounded-full border lg:h-10 lg:w-full lg:rounded-pil";
  return (
    <>
      {/* HP: judul ringkas tanpa banner. Laptop: banner seperti Dashboard. */}
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <h1 className="font-display text-[34px] font-semibold leading-none">Ular</h1>
        <Link href="/admin/ular/baru" className="d-tombolEmas tombol-tekan inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pil px-4 text-[14px] font-semibold">
          <Plus size={17} strokeWidth={1.8} aria-hidden /> Tambah
        </Link>
      </div>
      <div className="hidden lg:block">
        <KepalaHalaman>
          <h2 className="font-display text-[48px] font-semibold leading-none">Ular</h2>
          <p className="mt-3 text-[15px]" style={{ color: "var(--d-redup)" }}>{daftar.length} ular tercatat di toko.</p>
          <Link href="/admin/ular/baru" className="d-tombolEmas tombol-tekan mt-5 inline-flex h-11 items-center gap-2 rounded-pil px-5 text-[15px] font-semibold">
            <Plus size={18} strokeWidth={1.8} aria-hidden /> Tambah ular
          </Link>
        </KepalaHalaman>
      </div>

      {kabar && <KabarCustomer r={kabar} />}

      <div className="mt-4 flex gap-2.5 lg:mt-6">
        <div className="relative min-w-0 flex-1 lg:w-[360px] lg:flex-none">
          <Search size={18} strokeWidth={1.6} className="absolute left-4 top-1/2 -translate-y-1/2 text-mocha-700" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau morph" aria-label="Cari ular" className={`${pil} h-[46px] w-full pl-11`} />
        </div>
        {/* HP: pilihan jadi tombol ikon (select tembus pandang di atasnya). Laptop: dropdown biasa. */}
        <PilihRingkas ikon={<Eye size={16} strokeWidth={1.6} aria-hidden />} aktif={fTampil !== "semua"}>
          <select aria-label="Tampil atau sembunyi" value={fTampil} onChange={(e) => setFTampil(e.target.value)} className={pilih}>
            <option value="semua">Semua visibilitas</option><option value="tampil">Tampil</option><option value="sembunyi">Disembunyikan</option>
          </select>
        </PilihRingkas>
        <PilihRingkas ikon={<ArrowUpDown size={16} strokeWidth={1.6} aria-hidden />} aktif={urut !== "terbaru"}>
          <select aria-label="Urutkan" value={urut} onChange={(e) => setUrut(e.target.value)} className={pilih}>
            <option value="terbaru">Terbaru</option><option value="harga">Harga</option><option value="nama">Nama</option>
          </select>
        </PilihRingkas>
      </div>

      <div role="group" aria-label="Filter status" className="d-kaca mt-3 grid grid-cols-5 gap-1 !rounded-[18px] p-1 lg:inline-grid lg:w-auto lg:min-w-[560px]">
        {STATUS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={fStatus === id} onClick={() => setFStatus(id)} className={`tombol-tekan flex min-w-0 items-center justify-center rounded-[14px] py-2.5 text-[13px] font-medium lg:text-[14px] ${fStatus === id ? "d-tombolEmas" : "text-mocha-700"}`}>
            {label}
          </button>
        ))}
      </div>

      {daftar.length === 0 ? (
        <div className="mt-12 flex flex-col items-center gap-3 text-center">
          <p className="font-display text-[28px] font-semibold">Belum ada ular</p>
          <Link href="/admin/ular/baru" className="tombol-tekan rounded-pil px-8 py-4 font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Tambah ular pertama</Link>
        </div>
      ) : tampil.length === 0 ? (
        <p className="mt-12 text-center text-mocha-700">Tidak ada ular yang cocok dengan filter.</p>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
          {tampil.map((u) => {
            const cover = u.media.find((m) => m.tipe === "foto");
            const sold = u.status.kode === "sold";
            const estimasi = u.status.kode === "po" ? u.po_estimasi_tanggal : null;
            return (
              <li key={u.id} className="d-kaca relative flex min-w-0 flex-col gap-2.5 !rounded-[20px] p-2 lg:p-2.5">
                <button type="button" role="switch" aria-checked={u.tampil} aria-label={`Tampilkan ${u.nama} di katalog`} onClick={() => ubahTampil(u)} className="tombol-tekan absolute right-4 top-4 z-10 flex h-[26px] w-[26px] lg:h-9 lg:w-9 items-center justify-center rounded-full bg-[rgba(255,253,249,.9)] text-[#3B2008]">
                  {u.tampil ? <Eye size={13} strokeWidth={1.8} className="lg:h-[17px] lg:w-[17px]" aria-hidden /> : <EyeOff size={13} strokeWidth={1.8} className="lg:h-[17px] lg:w-[17px]" aria-hidden />}
                </button>
                <Link href={`/admin/ular/${u.id}`} className={`flex flex-col gap-2 ${sold ? "opacity-55" : ""}`}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[14px]">
                    {cover ? <Image src={cover.url} alt="" fill sizes="(min-width:1024px) 260px, 50vw" className={`object-cover ${sold ? "grayscale" : ""}`} /> : <FotoKosong />}
                    <div className="absolute left-2 top-2 [--color-mocha-700:#6B4A2A] [--color-mocha-900:#3B2008] [&>span]:!text-[#3B2008]">
                      <PilStatus status={estimasi ? { ...u.status, label: "PO" } : u.status} />
                    </div>
                    {!u.tampil && <span className="absolute bottom-2 left-2 rounded-pil bg-[rgba(30,18,6,.78)] px-2.5 py-1 text-[11px] font-medium text-[#FBF3E4]">Disembunyikan</span>}
                  </div>
                  <div className="min-w-0 px-1">
                    <h2 className="truncate font-display text-xl font-semibold leading-[1.1] lg:text-[24px]">{u.nama}</h2>
                    <p className="mt-1 truncate text-xs text-mocha-700 lg:text-[13px]">{u.jenis_kelamin} · {u.berat_gram} g</p>
                    {estimasi && <p className="truncate text-xs text-mocha-700 lg:text-[13px]">Estimasi {formatTanggal(estimasi)}</p>}
                    <p className="mt-1 text-sm font-semibold lg:text-[17px]">{formatRupiah(u.harga)}</p>
                  </div>
                </Link>
                <div className="mt-auto flex flex-col gap-2 border-t border-sand pt-2">
                  <select aria-label={`Status dasar ${u.nama}`} value={u.status_dasar} onChange={(e) => ubahStatus(u, e.target.value as "tersedia" | "po")} className="h-9 w-full min-w-0 rounded-pil border border-sand bg-putih-hangat pl-3.5 text-[13px]">
                    <option value="tersedia">Tersedia</option><option value="po">PO</option>
                  </select>
                  <div className="flex justify-center gap-3 py-0.5 lg:grid lg:grid-cols-3 lg:gap-1.5 lg:py-0">
                    <Link href={`/admin/ular/${u.id}`} aria-label={`Edit ${u.nama}`} className={`${aksi} border-sand text-mocha-900`}><Pencil size={14} strokeWidth={1.6} className="lg:h-4 lg:w-4" aria-hidden /></Link>
                    <button type="button" onClick={() => salin(u)} aria-label={`Duplikat ${u.nama}`} className={`${aksi} border-sand text-mocha-900`}><Copy size={14} strokeWidth={1.6} className="lg:h-4 lg:w-4" aria-hidden /></button>
                    <button type="button" onClick={() => setHapus(u)} aria-label={`Hapus ${u.nama}`} className={`${aksi} border-bata text-bata`}><Trash2 size={14} strokeWidth={1.6} className="lg:h-4 lg:w-4" aria-hidden /></button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {hapus && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="judul-hapus" className="fixed inset-0 z-30 flex items-center justify-center p-4">
          <button type="button" aria-label="Batal" className="anim-latar absolute inset-0 bg-[rgba(85,55,20,.32)]" onClick={() => setHapus(null)} />
          <div className="anim-skala relative w-full max-w-[440px] rounded-[28px] bg-putih-hangat p-7">
            <h2 id="judul-hapus" className="font-display text-2xl font-semibold">Hapus {hapus.nama}?</h2>
            <p className="mt-2 text-mocha-700">Ular dan fotonya dihapus permanen dan tidak bisa dikembalikan. Kalau cuma tidak ingin tampil, sembunyikan saja.</p>
            <div className="mt-6 flex gap-2.5">
              <button type="button" autoFocus onClick={() => setHapus(null)} className="flex-1 rounded-pil border border-mocha-900 p-3.5 font-medium">Batal</button>
              <button type="button" onClick={konfirmasiHapus} className="flex-1 rounded-pil border border-bata bg-bata p-3.5 font-medium text-krem">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
