"use client";
import { Copy, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { KepalaHalaman } from "./KepalaHalaman";
import { duplikatUlarAksi, hapusUlarAksi, setStatusDasarAksi, setTampilAksi } from "@/app/admin/(panel)/ular/aksi";
import { formatRupiah } from "@/lib/format";
import type { UlarAdmin } from "@/lib/types";
import { FotoKosong } from "../FotoKosong";
import { PilStatus } from "../PilStatus";
import { useToast } from "./Toast";

export function DaftarUlar({ awal }: { awal: UlarAdmin[] }) {
  const router = useRouter();
  const toast = useToast();
  const [, mulai] = useTransition();
  const [daftar, setDaftar] = useState(awal);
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
        (fStatus === "semua" || u.status_dasar === fStatus),
    );
    const o = { terbaru: (a: UlarAdmin, b: UlarAdmin) => b.dibuat_pada.localeCompare(a.dibuat_pada), harga: (a: UlarAdmin, b: UlarAdmin) => a.harga - b.harga, nama: (a: UlarAdmin, b: UlarAdmin) => a.nama.localeCompare(b.nama) } as const;
    return [...r].sort(o[urut as keyof typeof o]);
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
  return (
    <>
      <KepalaHalaman>
        <h1 className="font-display text-[40px] font-semibold leading-none lg:text-[48px]">Ular</h1>
        <p className="mt-3 text-[15px]" style={{ color: "var(--d-redup)" }}>{awal.length} ular tercatat di toko.</p>
        <Link href="/admin/ular/baru" className="d-tombolEmas tombol-tekan mt-5 inline-flex h-11 items-center gap-2 rounded-pil px-5 text-[15px] font-semibold">
          <Plus size={18} strokeWidth={1.8} aria-hidden /> Tambah ular
        </Link>
      </KepalaHalaman>

      <div className="mt-6 flex flex-wrap gap-2.5">
        <div className="relative min-w-[220px] flex-1 lg:max-w-[360px]">
          <Search size={18} strokeWidth={1.6} className="absolute left-4 top-1/2 -translate-y-1/2 text-mocha-700" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau morph" aria-label="Cari ular" className={`${pil} h-[46px] w-full pl-11`} />
        </div>
        <select aria-label="Tampil atau sembunyi" value={fTampil} onChange={(e) => setFTampil(e.target.value)} className={pil}>
          <option value="semua">Semua visibilitas</option><option value="tampil">Tampil</option><option value="sembunyi">Disembunyikan</option>
        </select>
        <select aria-label="Status dasar" value={fStatus} onChange={(e) => setFStatus(e.target.value)} className={pil}>
          <option value="semua">Semua status</option><option value="tersedia">Tersedia</option><option value="po">PO</option>
        </select>
        <select aria-label="Urutkan" value={urut} onChange={(e) => setUrut(e.target.value)} className={pil}>
          <option value="terbaru">Terbaru</option><option value="harga">Harga</option><option value="nama">Nama</option>
        </select>
      </div>

      {daftar.length === 0 ? (
        <div className="mt-12 flex flex-col items-center gap-3 text-center">
          <p className="font-display text-[28px] font-semibold">Belum ada ular</p>
          <Link href="/admin/ular/baru" className="tombol-tekan rounded-pil px-8 py-4 font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Tambah ular pertama</Link>
        </div>
      ) : tampil.length === 0 ? (
        <p className="mt-12 text-center text-mocha-700">Tidak ada ular yang cocok dengan filter.</p>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {tampil.map((u) => {
            const cover = u.media.find((m) => m.tipe === "foto");
            return (
              <li key={u.id} className={`flex flex-wrap items-center gap-x-4 gap-y-3 d-kaca p-3 ${u.tampil ? "" : "opacity-75"}`}>
                <div className="relative h-16 w-[52px] shrink-0 overflow-hidden rounded-xl lg:h-[72px] lg:w-[58px]">
                  {cover ? <Image src={cover.url} alt="" fill sizes="64px" className="object-cover" /> : <FotoKosong teks={false} />}
                </div>
                <div className="min-w-0 flex-1 basis-[160px]">
                  <Link href={`/admin/ular/${u.id}`} className="tautan block truncate font-display text-xl font-semibold leading-tight">{u.nama}</Link>
                  <p className="truncate text-[13px] text-mocha-700">{u.morph} · {u.jenis_kelamin} · {u.berat_gram} g</p>
                  <p className="mt-0.5 text-[15px] font-semibold">{formatRupiah(u.harga)}</p>
                </div>
                <div className="flex items-center gap-2"><PilStatus status={u.status} solid /></div>
                <label className="flex items-center gap-2 text-[13px] text-mocha-700">
                  <button type="button" role="switch" aria-checked={u.tampil} aria-label={`Tampilkan ${u.nama} di katalog`} onClick={() => ubahTampil(u)} className={`relative h-6 w-11 shrink-0 rounded-pil border transition-colors duration-150 ${u.tampil ? "border-mocha-900 bg-mocha-900" : "border-sand bg-linen"}`}>
                    <span className={`absolute left-0 top-0.5 h-4 w-4 rounded-full transition-transform duration-150 ${u.tampil ? "translate-x-[22px] bg-krem" : "translate-x-0.5 bg-mocha-700"}`} />
                  </button>
                  {u.tampil ? "Tampil" : "Disembunyikan"}
                </label>
                <select aria-label={`Status dasar ${u.nama}`} value={u.status_dasar} onChange={(e) => ubahStatus(u, e.target.value as "tersedia" | "po")} className="rounded-pil border border-sand bg-putih-hangat px-3 py-2 text-[13px]">
                  <option value="tersedia">Tersedia</option><option value="po">PO</option>
                </select>
                <div className="ml-auto flex gap-1.5">
                  <Link href={`/admin/ular/${u.id}`} aria-label={`Edit ${u.nama}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-sand text-mocha-900"><Pencil size={17} strokeWidth={1.6} aria-hidden /></Link>
                  <button type="button" onClick={() => salin(u)} aria-label={`Duplikat ${u.nama}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-sand text-mocha-900"><Copy size={17} strokeWidth={1.6} aria-hidden /></button>
                  <button type="button" onClick={() => setHapus(u)} aria-label={`Hapus ${u.nama}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-bata text-bata"><Trash2 size={17} strokeWidth={1.6} aria-hidden /></button>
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
