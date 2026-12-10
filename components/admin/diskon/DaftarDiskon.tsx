"use client";
import { Pencil, Plus, TicketPercent } from "lucide-react";
import { useCallback, useState, useTransition } from "react";
import { aktifDiskonAksi, hapusDiskonAksi, simpanDiskonAksi } from "@/app/admin/(panel)/diskon/aksi";
import { Hapus, tombolEmas, tombolSub } from "@/components/admin/konten/bersama";
import { useToast } from "@/components/admin/Toast";
import { Dialog, inputAdmin, tombolOutline, tombolUtama } from "@/components/transaksi/admin/Dialog";
import { formatRupiah, titikRibuan } from "@/lib/format";
import { rapikanKode, statusDiskon, type StatusDiskon } from "@/lib/hitung/diskon";
import type { BarisDiskon } from "@/lib/repo/diskon";

const LABEL: Record<StatusDiskon, string> = { aktif: "Aktif", terjadwal: "Belum mulai", habis: "Kuota habis", berakhir: "Berakhir", nonaktif: "Dimatikan" };
const tgl = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const tanggal = (s: string) => tgl.format(new Date(`${s}T00:00:00Z`));

export function DaftarDiskon({ daftar, hariIni }: { daftar: BarisDiskon[]; hariIni: string }) {
  const toast = useToast();
  const [form, setForm] = useState<BarisDiskon | "baru" | null>(null);
  const [proses, mulai] = useTransition();
  const tutup = useCallback(() => setForm(null), []);
  const jalankan = (f: () => Promise<void>, pesan: string) => mulai(async () => {
    try { await f(); toast(pesan); } catch { toast("Gagal menyimpan, coba lagi", true); }
  });

  return (
    <>
      <div className="mt-5 flex justify-end">
        <button type="button" className={tombolEmas} onClick={() => setForm("baru")}><Plus size={16} aria-hidden /> Buat kode</button>
      </div>

      {daftar.length === 0 ? (
        <p className="d-kaca mt-3 p-8 text-center" style={{ color: "var(--d-redup)" }}>Belum ada kode diskon.</p>
      ) : (
        <ul className="mt-3 grid gap-3 lg:grid-cols-2 lg:gap-5">
          {daftar.map((k) => {
            const st = statusDiskon(k, k.terpakai, hariIni);
            return (
              <li key={k.id} className="d-kaca flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-[20px] font-semibold tracking-wide"><TicketPercent size={20} strokeWidth={1.6} aria-hidden className="shrink-0" /><span className="break-all">{k.kode}</span></p>
                    <p className="tabular mt-1 text-[15px]">Potongan {formatRupiah(k.potongan)}</p>
                  </div>
                  <span className={`shrink-0 rounded-pil border px-3 py-1 text-[12px] font-semibold ${st === "aktif" ? "d-tombolEmas border-transparent" : "d-tombolSub"}`}>{LABEL[st]}</span>
                </div>
                <dl className="grid grid-cols-2 gap-3 text-[14px]">
                  <div><dt className="text-[12px]" style={{ color: "var(--d-redup)" }}>Berlaku</dt><dd>{tanggal(k.mulai)} – {tanggal(k.selesai)}</dd></div>
                  <div><dt className="text-[12px]" style={{ color: "var(--d-redup)" }}>Pemakaian</dt><dd className="tabular">{k.terpakai} dari {k.kuota}</dd></div>
                </dl>
                <div className="mt-auto flex flex-wrap items-center gap-2">
                  <button type="button" className={tombolSub} onClick={() => setForm(k)}><Pencil size={15} aria-hidden /> Ubah</button>
                  <button type="button" className={tombolSub} disabled={proses} onClick={() => jalankan(() => aktifDiskonAksi(k.id, !k.aktif), k.aktif ? "Kode dimatikan" : "Kode dinyalakan")}>{k.aktif ? "Matikan" : "Nyalakan"}</button>
                  <span className="ml-auto"><Hapus apa={`kode ${k.kode}`} onYa={() => jalankan(() => hapusDiskonAksi(k.id), "Kode dihapus")} /></span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {form && <FormDiskon awal={form === "baru" ? null : form} hariIni={hariIni} onTutup={tutup} />}
    </>
  );
}

function FormDiskon({ awal, hariIni, onTutup }: { awal: BarisDiskon | null; hariIni: string; onTutup: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({
    kode: awal?.kode ?? "", potongan: awal ? String(awal.potongan) : "", kuota: awal ? String(awal.kuota) : "",
    mulai: awal?.mulai ?? hariIni, selesai: awal?.selesai ?? hariIni,
  });
  const [gal, setGal] = useState<{ field?: string; error: string } | null>(null);
  const [proses, mulai] = useTransition();
  const set = (k: keyof typeof f, v: string) => { setF((s) => ({ ...s, [k]: v })); setGal(null); };
  const kirim = (e: React.FormEvent) => {
    e.preventDefault();
    mulai(async () => {
      const h = await simpanDiskonAksi(awal?.id ?? null, { ...f, potongan: Number(f.potongan), kuota: Number(f.kuota), aktif: awal?.aktif ?? true });
      if (!h.ok) return setGal(h);
      toast("Tersimpan");
      onTutup();
    });
  };
  const label = "flex flex-col gap-1.5 text-sm font-medium";
  const salah = (k: string) => gal?.field === k && <span role="alert" className="text-[13px] font-normal text-bata">{gal.error}</span>;
  return (
    <Dialog judul={awal ? "Ubah kode diskon" : "Buat kode diskon"} onTutup={onTutup}>
      <form onSubmit={kirim} noValidate className="flex flex-col gap-3.5">
        <label className={label}>Nama kode promo
          <input className={`${inputAdmin} font-normal uppercase`} value={f.kode} onChange={(e) => set("kode", rapikanKode(e.target.value))} maxLength={20} placeholder="MERDEKA50" autoCapitalize="characters" autoComplete="off" />
          {salah("kode")}
        </label>
        <label className={label}>Potongan harga (Rp)
          <input className={`${inputAdmin} font-normal`} value={titikRibuan(f.potongan)} onChange={(e) => set("potongan", e.target.value.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" placeholder="100.000" />
          {salah("potongan")}
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={label}>Mulai
            <input type="date" className={`${inputAdmin} min-w-0 font-normal`} value={f.mulai} onChange={(e) => set("mulai", e.target.value)} />
            {salah("mulai")}
          </label>
          <label className={label}>Sampai
            <input type="date" className={`${inputAdmin} min-w-0 font-normal`} value={f.selesai} min={f.mulai} onChange={(e) => set("selesai", e.target.value)} />
            {salah("selesai")}
          </label>
        </div>
        <label className={label}>Jumlah pemakaian
          <input className={`${inputAdmin} font-normal`} value={f.kuota} onChange={(e) => set("kuota", e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="20" />
          <span className="text-[13px] font-normal text-mocha-700">Total semua pembeli. Pesanan yang batal atau lewat batas bayar tidak dihitung.</span>
          {salah("kuota")}
        </label>
        {gal && !gal.field && <p role="alert" className="text-[13px] text-bata">{gal.error}</p>}
        <div className="mt-1 flex justify-end gap-2">
          <button type="button" className={tombolOutline} onClick={onTutup}>Batal</button>
          <button className={tombolUtama} style={{ background: "var(--g-tombol)" }} disabled={proses}>{proses ? "Menyimpan…" : "Simpan"}</button>
        </div>
      </form>
    </Dialog>
  );
}
