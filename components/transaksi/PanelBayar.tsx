"use client";
import { AlertCircle, Check, ImagePlus, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { formatRupiah, linkWA } from "@/lib/format";
import type { Rekening } from "@/lib/hitung/types";
import { kompresFoto } from "@/lib/unggah";
import { QrisBayar } from "./QrisBayar";
import { Salin } from "./Salin";
import css from "./transaksi.module.css";

/** Instruksi transfer + pilih rekening tujuan + upload bukti (kompres di browser, progres, pratinjau). PRD halaman 7, 9, 10. */
export function PanelBayar({ kode, token, tambahan, nominal, rekening, wa, judul = "Bayar sekarang", tombol = "Kirim bukti" }: {
  kode?: string; token?: string; /** token ongkir tambahan */ tambahan?: string; nominal: number; rekening: Rekening[]; wa: string; judul?: string; tombol?: string;
}) {
  const router = useRouter();
  const [pilih, setPilih] = useState(rekening.length === 1 ? 0 : -1);
  const [file, setFile] = useState<Blob | null>(null);
  const [pratinjau, setPratinjau] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progres, setProgres] = useState<number | null>(null);
  const [selesai, setSelesai] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const uid = useId();
  const adaQris = rekening.some((r) => r.qris);

  if (!rekening.length)
    return (
      <section className="rounded-[22px] border border-sand bg-putih-hangat p-5">
        <h2 className="font-display text-2xl font-semibold">{judul}</h2>
        <p className="mt-2 text-[15px] text-mocha-700">Rekening tujuan belum tersedia. Minta nomor rekening lewat WA, pesananmu tetap aman.</p>
        <a href={linkWA(wa, `Halo Presiden Ball Python, saya mau bayar pesanan ${kode ?? ""}. Boleh minta nomor rekeningnya?`)} className="tombol-tekan mt-4 inline-flex rounded-pil border border-mocha-900 px-6 py-3 text-[15px] font-medium">Tanya rekening via WA</a>
      </section>
    );

  async function pilihFile(f: File | undefined) {
    setError(null);
    if (!f) return;
    try {
      const b = await kompresFoto(f);
      if (b.size > 5 * 1024 * 1024) throw new Error("Ukuran foto maksimal 5 MB");
      setFile(b);
      setPratinjau((lama) => { if (lama) URL.revokeObjectURL(lama); return URL.createObjectURL(b); });
    } catch (e) {
      setFile(null);
      setError((e as Error).message);
    }
  }

  function kirim() {
    if (pilih < 0) return setError(adaQris ? "Pilih rekening atau QRIS yang kamu pakai" : "Pilih rekening yang kamu pakai untuk transfer");
    if (!file) return setError("Lampirkan foto bukti transfer");
    setError(null);
    const fd = new FormData();
    if (kode) fd.set("kode", kode);
    if (token) fd.set("token", token);
    if (tambahan) fd.set("tambahan", tambahan);
    fd.set("rekening", rekening[pilih].qris ? "QRIS" : `${rekening[pilih].bank} ${rekening[pilih].no}`);
    fd.set("file", file, "bukti.webp");
    const x = new XMLHttpRequest();
    x.open("POST", "/api/bukti");
    x.upload.onprogress = (e) => e.lengthComputable && setProgres(Math.round((e.loaded / e.total) * 100));
    x.onload = () => {
      setProgres(null);
      let j: { ok?: boolean; error?: string } = {};
      try { j = JSON.parse(x.responseText); } catch { /* respons bukan JSON */ }
      if (j.ok) { setSelesai(true); setTimeout(() => router.refresh(), 1400); } else setError(j.error ?? "Gagal mengirim bukti, coba lagi");
    };
    x.onerror = () => { setProgres(null); setError("Koneksi terputus, coba lagi"); };
    setProgres(0);
    x.send(fd);
  }

  if (selesai)
    return (
      <section className={`${css.kartuMasuk} rounded-[22px] border border-sand bg-putih-hangat p-6 text-center`} role="status">
        <svg className={`${css.centang} mx-auto`} width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#553714" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="32" cy="32" r="25" /><path d="M21 33l8 8 14-17" />
        </svg>
        <p className="mt-3 font-display text-2xl font-semibold">Bukti terkirim</p>
        <p className="mt-1 text-[15px] text-mocha-700">Admin akan mengecek pembayaranmu.</p>
      </section>
    );

  return (
    <section className="flex flex-col gap-5 rounded-[22px] border border-sand bg-putih-hangat p-5 lg:p-6" aria-labelledby="judul-bayar">
      <div>
        <h2 id="judul-bayar" className="font-display text-2xl font-semibold">{judul}</h2>
        <p className="mt-1 text-[15px] text-mocha-700">{adaQris ? "Bayar" : "Transfer"} tepat <b className="tabular text-mocha-900">{formatRupiah(nominal)}</b>, lalu kirim fotonya di bawah.</p>
        <div className="mt-2"><Salin teks={String(nominal)} label="Salin nominal" /></div>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-medium">{adaQris ? "Cara bayar" : "Rekening tujuan"}{rekening.length > 1 && " (pilih yang kamu pakai)"}</legend>
        {rekening.map((r, i) => (
          <div key={r.qris ?? r.no} className={`rounded-[22px] border p-4 ${pilih === i ? "border-mocha-900" : "border-sand"}`}>
            <label className="flex cursor-pointer items-start gap-3">
              <input type="radio" name={`${uid}-rek`} checked={pilih === i} onChange={() => setPilih(i)} className="mt-1.5 h-4 w-4 accent-[#553714]" />
              <span>
                <span className="block text-[13px] text-mocha-700">{r.qris ? (r.atas_nama ? `a.n. ${r.atas_nama}` : "Semua bank dan e-wallet") : `${r.bank} · a.n. ${r.atas_nama}`}</span>
                <span className="tabular block text-xl font-semibold tracking-wide">{r.qris ? "QRIS" : r.no}</span>
              </span>
            </label>
            {r.qris ? pilih === i && <QrisBayar url={r.qris} /> : <div className="mt-3 pl-7"><Salin teks={r.no} label="Salin no. rekening" /></div>}
          </div>
        ))}
      </fieldset>

      <div>
        <p className="mb-2 text-sm font-medium">Bukti transfer</p>
        <input ref={input} type="file" accept="image/*" className="sr-only" id={`${uid}-file`} onChange={(e) => pilihFile(e.target.files?.[0])} />
        <label htmlFor={`${uid}-file`} className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] border-[1.5px] border-dashed border-taupe bg-putih-hangat p-6 text-center text-[15px] text-mocha-700">
          {pratinjau ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pratinjau} alt="Pratinjau bukti transfer" className="max-h-56 rounded-[14px] object-contain" />
          ) : (
            <><ImagePlus size={26} strokeWidth={1.4} aria-hidden /> Pilih foto bukti transfer</>
          )}
          {pratinjau && <span className="text-[13px]">Ketuk untuk ganti foto</span>}
        </label>
      </div>

      {error && <p role="alert" className="flex items-start gap-2 text-sm text-bata"><AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden /> {error}</p>}
      {progres !== null && (
        <div role="progressbar" aria-valuenow={progres} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-sand">
          <div className="h-full bg-mocha-900" style={{ width: `${progres}%` }} />
        </div>
      )}
      <button type="button" onClick={kirim} disabled={progres !== null} className="tombol-tekan flex items-center justify-center gap-2 rounded-pil px-8 py-3 text-[15px] lg:py-[17px] lg:text-base font-medium text-krem disabled:opacity-60" style={{ background: "var(--g-tombol)" }}>
        {progres !== null ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Check size={18} strokeWidth={1.8} aria-hidden />} {progres !== null ? "Mengirim…" : tombol}
      </button>
    </section>
  );
}
