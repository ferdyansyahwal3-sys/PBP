"use client";
import { ImagePlus, Paperclip, Pencil, Plus, ReceiptText, Tag, Trash2, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { hapusKategoriAksi, hapusPengeluaranAksi, tambahKategoriAksi, ubahKategoriAksi } from "@/app/admin/(panel)/keuangan/aksi";
import { formatRupiah, titikRibuan } from "@/lib/format";
import { labelTanggal, type Periode } from "@/lib/hitung/keuangan";
import type { BarisPengeluaran, HasilKategori, Kategori } from "@/lib/repo/pengeluaran";
import { Angka, Kartu, rp } from "./Bagian";
import { Ekspor } from "./Ekspor";
import { FilterPeriode } from "./FilterPeriode";
import { GrafikBulanan } from "./Grafik";
import { BatangMendatar } from "./Interaktif";
import { useBatasBaris } from "./gulir";

type Ular = { id: string; nama: string };
const isian = "h-11 w-full rounded-[14px] border border-sand bg-putih-hangat px-3 text-[14.5px]";
const kecil = "h-9 w-full min-w-0 rounded-[12px] border border-sand bg-putih-hangat px-3 text-[13.5px]";
const redup = { color: "var(--d-redup)" } as const;
const emas = "d-tombolEmas tombol-tekan flex h-11 items-center justify-center gap-1.5 rounded-pil px-5 text-[14px] font-semibold disabled:opacity-60";
const sub = "d-tombolSub tombol-tekan flex h-11 items-center justify-center gap-1.5 rounded-pil px-4 text-[14px]";
const ikon = "d-tombolSub tombol-tekan flex h-8 w-8 shrink-0 items-center justify-center rounded-full";

export function TabPengeluaran({ baris, kategori, ular, hariIni, p, totalLalu, tren }: { baris: BarisPengeluaran[]; kategori: Kategori[]; ular: Ular[]; hariIni: string; p: Periode; totalLalu: number; tren: { label: string[]; nilai: number[] } }) {
  const [kat, setKat] = useState("");
  const [form, setForm] = useState<BarisPengeluaran | "baru" | null>(null);
  const [yakin, setYakin] = useState<string | null>(null);
  const [proses, mulai] = useTransition();
  const daftar = useBatasBaris(6);
  const nama = (id: string | null) => kategori.find((k) => k.id === id)?.nama ?? "Tanpa kategori";
  const namaUlar = (id: string | null) => ular.find((u) => u.id === id)?.nama ?? null;
  const tampil = baris.filter((b) => !kat || b.kategori_id === kat);
  const total = tampil.reduce((a, b) => a + b.nominal, 0);
  const semua = baris.reduce((a, b) => a + b.nominal, 0);
  const perKategori = [...baris.reduce((m, b) => m.set(nama(b.kategori_id), (m.get(nama(b.kategori_id)) ?? 0) + b.nominal), new Map<string, number>())].map(([nama, nilai]) => ({ nama, nilai })).sort((a, b) => b.nilai - a.nilai);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <FilterPeriode dasar="/admin/keuangan" p={p} tab="pengeluaran">
        <Ekspor nama={`pengeluaran-${p.dari}_${p.sampai}`} baris={[["Tanggal", "Kategori", "Nominal", "Catatan", "Ular"], ...tampil.map((b) => [b.tanggal, nama(b.kategori_id), b.nominal, b.catatan, namaUlar(b.snake_id)])]} />
      </FilterPeriode>
      <button type="button" className={`${emas} sm:w-fit`} onClick={() => setForm("baru")}><Plus size={18} strokeWidth={1.8} aria-hidden /> Tambah pengeluaran</button>
      {form && <FormPengeluaran key={form === "baru" ? "baru" : form.id} lama={form === "baru" ? null : form} kategori={kategori} ular={ular} hariIni={hariIni} tutup={() => setForm(null)} />}

      <div className="grid grid-cols-2 gap-3 lg:gap-5 lg:grid-cols-3">
        <div className="col-span-2 grid lg:col-span-1"><Angka ringkas label="Total pengeluaran" nilai={rp(semua)} kini={semua} lalu={totalLalu} ikon={<Wallet size={18} aria-hidden />} spark={tren.nilai} /></div>
        <Angka label="Jumlah catatan" nilai={String(baris.length)} ket={baris.length ? `rata-rata ${rp(Math.round(semua / baris.length))}` : "periode ini"} ikon={<ReceiptText size={18} aria-hidden />} />
        <Angka label="Kategori terbesar" nilai={perKategori[0]?.nama ?? "–"} ket={perKategori[0] ? rp(perKategori[0].nilai) : "belum ada"} ikon={<Tag size={18} aria-hidden />} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <Kartu judul="Pengeluaran per bulan" sub="Ketuk bulan untuk melihat angkanya">
          <GrafikBulanan jenis="batang" judul="Pengeluaran per bulan" label={tren.label} seri={[{ nama: "Pengeluaran", warna: "var(--k-1)", nilai: tren.nilai }]} />
        </Kartu>
        <Kartu judul="Per kategori" sub="Ketuk kategori untuk menyaring daftar">
          <BatangMendatar data={perKategori} format="rupiah" kosong="Belum ada pengeluaran di periode ini." pilih={kat ? nama(kat) : ""} batas={{ hp: 3, laptop: 4 }}
            onPilih={(n) => { const id = kategori.find((k) => k.nama === n)?.id ?? ""; setKat((lama) => (lama === id ? "" : id)); }} />
        </Kartu>
      </div>

      <section className="d-kaca p-4 lg:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[13px]" style={redup}>{tampil.length} catatan · total <b className="tabular" style={{ color: "var(--d-teks)" }}>{formatRupiah(total)}</b></p>
          <select value={kat} onChange={(e) => setKat(e.target.value)} aria-label="Filter kategori" className="d-tombolSub h-8 max-w-full rounded-pil pl-3 pr-8 text-[13px]">
            <option value="">Semua kategori</option>
            {kategori.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </select>
        </div>
        {tampil.length === 0 ? (
          <p className="py-6 text-center text-[14px]" style={redup}>{baris.length ? "Tidak ada yang cocok dengan filter." : "Belum ada pengeluaran di periode ini."}</p>
        ) : (
          <ul ref={daftar} className="d-gulir mt-3 flex flex-col gap-2">
            {tampil.map((b) => (
              <li key={b.id} className="d-sub grid shrink-0 grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 px-4 py-3 sm:grid-cols-[1fr_auto_auto]">
                <div className="row-span-2 min-w-0 sm:row-span-1">
                  <p className="text-[14px] font-medium">{nama(b.kategori_id)}</p>
                  <p className="text-[12px] [overflow-wrap:anywhere]" style={redup}>{labelTanggal(b.tanggal)}{namaUlar(b.snake_id) && ` · ${namaUlar(b.snake_id)}`}{b.catatan && ` · ${b.catatan}`}</p>
                </div>
                <b className="tabular text-right text-[14.5px] font-semibold">{formatRupiah(b.nominal)}</b>
                <div className="col-start-2 flex items-center justify-end gap-1.5 sm:col-start-auto">
                  {b.nota_path && <a href={`/api/admin/nota?p=${encodeURIComponent(b.nota_path)}`} target="_blank" rel="noreferrer" aria-label="Lihat foto nota" title="Lihat foto nota" className={ikon}><Paperclip size={16} aria-hidden /></a>}
                  <button type="button" aria-label={`Ubah ${nama(b.kategori_id)} ${formatRupiah(b.nominal)}`} title="Ubah" className={ikon} onClick={() => { setForm(b); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Pencil size={16} aria-hidden /></button>
                  {yakin === b.id ? (
                    <>
                      <button type="button" disabled={proses} className={`${sub} !h-8 !text-[13px] font-semibold`} style={{ color: "var(--d-merah)" }} onClick={() => mulai(async () => { await hapusPengeluaranAksi(b.id); setYakin(null); })}>Ya, hapus</button>
                      <button type="button" className={`${sub} !h-8 !text-[13px]`} onClick={() => setYakin(null)}>Batal</button>
                    </>
                  ) : (
                    <button type="button" aria-label={`Hapus ${nama(b.kategori_id)} ${formatRupiah(b.nominal)}`} title="Hapus" className={ikon} onClick={() => setYakin(b.id)}><Trash2 size={16} aria-hidden /></button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <KelolaKategori kategori={kategori} />
      <p className="text-[12.5px]" style={redup}>Pembelian ular tidak dicatat di sini, tapi di kolom Modal pada form ular supaya tidak terhitung dua kali.</p>
    </div>
  );
}

function FormPengeluaran({ lama, kategori, ular, hariIni, tutup }: { lama: BarisPengeluaran | null; kategori: Kategori[]; ular: Ular[]; hariIni: string; tutup: () => void }) {
  const router = useRouter();
  const [nominal, setNominal] = useState(lama ? String(lama.nominal) : "");
  const [foto, setFoto] = useState("");
  const [error, setError] = useState("");
  const [kirim, setKirim] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  async function simpan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setKirim(true);
    setError("");
    const data = new FormData(e.currentTarget);
    data.set("nominal", nominal);
    try {
      const h = await (await fetch("/api/admin/pengeluaran", { method: "POST", body: data })).json();
      if (!h.ok) return setError(h.error);
      router.refresh();
      tutup();
    } catch {
      setError("Gagal menyimpan. Cek koneksi lalu coba lagi.");
    } finally {
      setKirim(false);
    }
  }

  const label = "flex flex-col gap-1 text-[13px] font-medium";
  return (
    <form onSubmit={simpan} className="d-kaca grid gap-3 p-4 sm:grid-cols-2 lg:p-5" aria-label={lama ? "Ubah pengeluaran" : "Tambah pengeluaran"}>
      <h2 className="font-display text-[22px] font-semibold sm:col-span-2">{lama ? "Ubah pengeluaran" : "Pengeluaran baru"}</h2>
      <input type="hidden" name="id" value={lama?.id ?? ""} />
      <label className={label}>Tanggal<input type="date" name="tanggal" required defaultValue={lama?.tanggal ?? hariIni} className={isian} /></label>
      <label className={label}>Kategori
        <select name="kategori_id" required defaultValue={lama?.kategori_id ?? ""} className={isian}>
          <option value="" disabled>Pilih kategori</option>
          {kategori.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
      </label>
      <label className={label}>Nominal (Rp)<input inputMode="numeric" required value={titikRibuan(nominal)} onChange={(e) => setNominal(e.target.value.replace(/\D/g, ""))} placeholder="150.000" className={isian} /></label>
      <label className={label}>Ular terkait (opsional)
        <select name="snake_id" defaultValue={lama?.snake_id ?? ""} className={isian}>
          <option value="">Tidak ada</option>
          {ular.map((u) => <option key={u.id} value={u.id}>{u.nama}</option>)}
        </select>
      </label>
      <label className={`${label} sm:col-span-2`}>Catatan<input name="catatan" maxLength={300} defaultValue={lama?.catatan ?? ""} placeholder="Mis. ASF 20 ekor" className={isian} /></label>
      <div className="flex flex-wrap items-center gap-3 text-[13px] sm:col-span-2">
        <input ref={file} type="file" name="nota" accept="image/*" className="sr-only" id="nota" onChange={(e) => setFoto(e.target.files?.[0]?.name ?? "")} />
        <label htmlFor="nota" className={`${sub} cursor-pointer`}><ImagePlus size={17} strokeWidth={1.6} aria-hidden /> {foto || (lama?.nota_path ? "Ganti foto nota" : "Foto nota (opsional)")}</label>
        {lama?.nota_path && !foto && <label className="flex items-center gap-2"><input type="checkbox" name="hapus_nota" value="1" className="h-4 w-4" /> Hapus foto nota</label>}
      </div>
      {error && <p role="alert" className="text-[13.5px] sm:col-span-2" style={{ color: "var(--d-merah)" }}>{error}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button className={emas} disabled={kirim}>{kirim ? "Menyimpan…" : "Simpan"}</button>
        <button type="button" className={sub} onClick={tutup}>Batal</button>
      </div>
    </form>
  );
}

function KelolaKategori({ kategori }: { kategori: Kategori[] }) {
  const [baru, setBaru] = useState("");
  const [error, setError] = useState("");
  const [proses, mulai] = useTransition();
  const jalan = (f: () => Promise<HasilKategori>, sesudah?: () => void) => mulai(async () => {
    const h = await f();
    setError(h.ok ? "" : h.error);
    if (h.ok) sesudah?.();
  });
  return (
    <details className="d-kaca w-full px-4 py-2.5 open:py-4 lg:w-fit lg:open:w-full lg:max-w-[460px]">
      <summary className="cursor-pointer text-[13.5px] font-medium">Kelola kategori</summary>
      <ul className="mt-3 flex flex-col gap-2">
        {kategori.map((k) => (
          <li key={k.id + k.nama} className="flex items-center gap-2">
            <input defaultValue={k.nama} maxLength={60} aria-label={`Nama kategori ${k.nama}`} className={kecil}
              onBlur={(e) => e.target.value.trim() !== k.nama && jalan(() => ubahKategoriAksi(k.id, e.target.value))}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
            <button type="button" disabled={proses} aria-label={`Hapus kategori ${k.nama}`} title="Hapus" className={ikon} onClick={() => jalan(() => hapusKategoriAksi(k.id))}><Trash2 size={16} aria-hidden /></button>
          </li>
        ))}
      </ul>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); jalan(() => tambahKategoriAksi(baru), () => setBaru("")); }}>
        <input value={baru} onChange={(e) => setBaru(e.target.value)} maxLength={60} placeholder="Kategori baru" aria-label="Nama kategori baru" className={kecil} />
        <button className={`${emas} !h-9 !px-4 !text-[13px]`} disabled={proses}>Tambah</button>
      </form>
      {error && <p role="alert" className="mt-2 text-[13.5px]" style={{ color: "var(--d-merah)" }}>{error}</p>}
      <p className="mt-2 text-[12px]" style={redup}>Ubah nama langsung di kotaknya. Kategori yang masih dipakai tidak bisa dihapus.</p>
    </details>
  );
}
