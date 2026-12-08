"use client";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dialog } from "./Dialog";

const HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const dua = (n: number) => String(n).padStart(2, "0");
const iso = (t: number, b: number, h: number) => `${t}-${dua(b + 1)}-${dua(h)}`;
const pendek = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
const rentang = (a: string, b: string) => (!a || !b ? pendek(a || b) : a === b ? pendek(a) : `${pendek(a)} – ${pendek(b)}`);

/** Filter tanggal (Transaksi HP; Keuangan dan Laporan semua ukuran): ketuk satu tanggal, atau dua tanggal untuk rentang. */
export function KalenderFilter({ dasar, dari = "", sampai = "", jalur = "/admin/transaksi" }: { /** query tanpa tanggal */ dasar: string; dari?: string; sampai?: string; jalur?: string }) {
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const [a, setA] = useState(dari);
  const [b, setB] = useState(sampai);
  const [bulan, setBulan] = useState({ t: 2000, b: 0 });

  const bukaKalender = () => {
    const d = dari || sampai ? new Date(`${dari || sampai}T00:00:00`) : new Date();
    setBulan({ t: d.getFullYear(), b: d.getMonth() });
    setA(dari); setB(sampai); setBuka(true);
  };
  const geser = (n: number) => { const d = new Date(bulan.t, bulan.b + n, 1); setBulan({ t: d.getFullYear(), b: d.getMonth() }); };
  const pilih = (s: string) => {
    if (!a || b) { setA(s); setB(""); }
    else if (s < a) { setB(a); setA(s); }
    else setB(s);
  };
  const ke = (q: string) => { setBuka(false); router.push(`${jalur}?${q}`); };

  const kosong = (new Date(bulan.t, bulan.b, 1).getDay() + 6) % 7;
  const jumlah = new Date(bulan.t, bulan.b + 1, 0).getDate();
  const ada = !!(dari || sampai);

  return (
    <>
      <button type="button" onClick={bukaKalender} className={`flex h-8 items-center gap-1.5 rounded-pil px-3 text-[13px] ${ada ? "d-tombolEmas font-semibold" : "d-tombolSub"}`}>
        <CalendarDays size={14} strokeWidth={1.8} aria-hidden /> {ada ? rentang(dari, sampai) : "Tanggal"}
      </button>
      {buka && (
        <Dialog judul="Pilih tanggal" onTutup={() => setBuka(false)}>
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => geser(-1)} aria-label="Bulan sebelumnya" className="d-tombolSub flex h-9 w-9 items-center justify-center rounded-full"><ChevronLeft size={16} aria-hidden /></button>
            <p className="text-[15px] font-semibold">{new Date(bulan.t, bulan.b, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</p>
            <button type="button" onClick={() => geser(1)} aria-label="Bulan berikutnya" className="d-tombolSub flex h-9 w-9 items-center justify-center rounded-full"><ChevronRight size={16} aria-hidden /></button>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-y-1 text-center">
            {HARI.map((h) => <span key={h} className="pb-1 text-xs text-mocha-700">{h}</span>)}
            {Array.from({ length: kosong }, (_, i) => <span key={`k${i}`} />)}
            {Array.from({ length: jumlah }, (_, i) => {
              const s = iso(bulan.t, bulan.b, i + 1);
              const ujung = s === a || s === b;
              const tengah = !!a && !!b && s > a && s < b;
              return (
                <button key={s} type="button" aria-pressed={ujung || tengah} onClick={() => pilih(s)} className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-[14px] ${ujung ? "d-tombolEmas font-semibold" : tengah ? "d-sub" : ""}`}>{i + 1}</button>
              );
            })}
          </div>
          <p className="mt-3 text-[13px] text-mocha-700">{!a ? "Ketuk satu tanggal." : b ? rentang(a, b) : `${pendek(a)}. Ketuk tanggal lain untuk rentang.`}</p>
          <div className="mt-3 flex justify-end gap-2">
            {ada && <button type="button" onClick={() => ke(dasar)} className="rounded-pil px-4 py-2 text-[13.5px]">Hapus</button>}
            <button type="button" disabled={!a} onClick={() => ke(`${dasar}&dari=${a}&sampai=${b || a}`)} className="d-tombolEmas tombol-tekan rounded-pil px-5 py-2 text-[13.5px] font-semibold disabled:opacity-50">Terapkan</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
