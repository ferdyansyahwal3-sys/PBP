"use client";
import { useState } from "react";
import { formatRupiah } from "@/lib/format";
import { redup, rp } from "./Bagian";
import { singkat } from "./Grafik";

type Data = { nama: string; nilai: number };
type Format = "rupiah" | "jumlah";
const tulis = (n: number, f: Format) => (f === "rupiah" ? rp(n) : String(n));
const WARNA = ["var(--k-1)", "var(--k-2)", "var(--k-3)"];

/** Batang mendatar; ketuk/arahkan untuk melihat porsinya. `onPilih` membuat baris jadi tombol saring. */
export function BatangMendatar({ data, format, kosong, pilih, onPilih }: { data: Data[]; format: Format; kosong: string; pilih?: string; onPilih?: (nama: string) => void }) {
  const [aktif, setAktif] = useState<string | null>(null);
  if (!data.length) return <p className="text-[13.5px]" style={redup}>{kosong}</p>;
  const maks = Math.max(...data.map((d) => d.nilai), 1);
  const total = data.reduce((a, d) => a + d.nilai, 0);
  const sorot = aktif ?? (pilih || data[0].nama);
  return (
    <ul className="flex flex-col gap-1" onPointerLeave={() => setAktif(null)}>
      {data.map((d) => (
        <li key={d.nama}>
          <button type="button" aria-pressed={onPilih ? pilih === d.nama : undefined} onPointerEnter={() => setAktif(d.nama)} onFocus={() => setAktif(d.nama)} onClick={() => (onPilih ? onPilih(d.nama) : setAktif(d.nama))}
            className="block w-full px-1 py-1.5 text-left text-[14px]">
            <span className="flex justify-between gap-3">
              <span className="min-w-0 truncate">{d.nama}</span>
              <b className="tabular shrink-0 font-semibold">{sorot === d.nama && total > 0 && <span className="mr-2 font-normal" style={redup}>{Math.round((d.nilai / total) * 100)}%</span>}{tulis(d.nilai, format)}</b>
            </span>
            <span className="mt-1 block h-2 rounded-full" style={{ background: "var(--d-trek)" }} aria-hidden>
              <span className={`block h-2 rounded-full transition-[width,background] duration-300 ${sorot === d.nama ? "k-nyala" : ""}`} style={{ width: `${Math.max((d.nilai / maks) * 100, 2)}%`, background: sorot === d.nama ? "linear-gradient(90deg,#F8C690,#E08A40)" : "var(--d-batang)" }} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Donat komposisi (maks 3 bagian); arahkan ke irisan atau legenda untuk menyorot. */
export function DonatBagian({ data, tengah, format }: { data: Data[]; tengah: { angka: string; label: string }; format: Format }) {
  const [aktif, setAktif] = useState<number | null>(null);
  const nilai = data.map((d) => Math.max(d.nilai, 0));
  const total = nilai.reduce((a, n) => a + n, 0);
  const R = 42, K = 2 * Math.PI * R;
  const persen = (i: number) => (total ? Math.round((nilai[i] / total) * 100) : 0);
  return (
    <div className="flex items-center gap-3 lg:gap-5" onPointerLeave={() => setAktif(null)}>
      <div className="relative h-[108px] w-[108px] shrink-0 lg:h-[124px] lg:w-[124px]">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={data.map((d) => `${d.nama} ${tulis(d.nilai, format)}`).join(", ")}>
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--d-trek)" strokeWidth="12" />
          {total > 0 && data.map((d, i) => nilai[i] > 0 && (
            <circle key={d.nama} cx="60" cy="60" r={R} fill="none" stroke={WARNA[i]} strokeWidth={aktif === i ? 16 : 12} opacity={aktif !== null && aktif !== i ? 0.45 : 1}
              strokeDasharray={`${Math.max((nilai[i] / total) * K - 2, 0.5)} ${K}`} strokeDashoffset={-(nilai.slice(0, i).reduce((a, n) => a + n, 0) / total) * K}
              style={{ transition: "stroke-width .15s, opacity .15s" }} onPointerEnter={() => setAktif(i)} onClick={() => setAktif(i)} />
          ))}
        </svg>
        <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[22px] font-semibold leading-none">{aktif === null ? tengah.angka : format === "rupiah" ? singkat(data[aktif].nilai) : data[aktif].nilai}</span>
          <span className="mt-1 max-w-[80px] text-[11px] leading-tight" style={redup}>{aktif === null ? tengah.label : `${data[aktif].nama} · ${persen(aktif)}%`}</span>
        </span>
      </div>
      <ul className="min-w-0 flex-1 text-[13px] lg:text-[14px]">
        {data.map((d, i) => (
          <li key={d.nama} className="flex cursor-default flex-col px-1 py-1 xl:flex-row xl:items-center xl:justify-between xl:gap-3" onPointerEnter={() => setAktif(i)} onClick={() => setAktif(i)}>
            <span className="flex min-w-0 items-center gap-2"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: WARNA[i] }} aria-hidden /><span className="truncate">{d.nama}</span></span>
            <span className="tabular shrink-0 pl-[18px] font-semibold xl:pl-0">{tulis(d.nilai, format)} <span className="font-normal" style={redup}>{persen(i)}%</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export type Anak = { nama: string; nilai: number; total?: boolean };

/** Tangga omzet ke laba: baris `total` = posisi, baris lain = penambah/pengurang dari posisi sebelumnya. */
export function GrafikTangga({ data }: { data: Anak[] }) {
  const [aktif, setAktif] = useState<number | null>(null);
  const batang = data.reduce<(Anak & { a: number; b: number; akhir: number })[]>((xs, d) => {
    const awal = d.total ? 0 : (xs.at(-1)?.akhir ?? 0);
    const akhir = d.total ? d.nilai : awal + d.nilai;
    return [...xs, { ...d, akhir, a: Math.min(awal, akhir), b: Math.max(awal, akhir) }];
  }, []);
  const min = Math.min(...batang.map((x) => x.a), 0), rentang = Math.max(...batang.map((x) => x.b), 0) - min || 1;
  const dasar = data[0]?.nilai ?? 0;
  const s = aktif === null ? null : batang[aktif];
  return (
    <div onPointerLeave={() => setAktif(null)}>
      <ul className="flex flex-col gap-1">
        {batang.map((x, i) => (
          <li key={x.nama}>
            <button type="button" onPointerEnter={() => setAktif(i)} onFocus={() => setAktif(i)} onClick={() => setAktif(i)} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-1 py-1.5 text-left text-[14px] sm:grid-cols-[150px_1fr_120px]">
              <span className={x.total ? "font-semibold" : ""}>{x.nama}</span>
              <span className="tabular text-right font-semibold sm:order-3">{rp(x.nilai)}</span>
              <span className="relative col-span-2 block h-3 rounded-full sm:order-2 sm:col-span-1" style={{ background: "var(--d-trek)" }} aria-hidden>
                <span className={`absolute inset-y-0 rounded-full ${aktif === i ? "k-nyala" : ""}`} style={{ left: `${((x.a - min) / rentang) * 100}%`, width: `${x.nilai ? Math.max(((x.b - x.a) / rentang) * 100, 1.5) : 0}%`, background: aktif !== null && aktif !== i ? "var(--d-batang)" : x.total ? "var(--k-1)" : "var(--k-3)" }} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 min-h-[18px] text-[12.5px]" style={redup} role="status">
        {s && dasar > 0 ? `${s.nama.replace(/^[−=] /, "")}: ${formatRupiah(Math.abs(s.nilai))}, ${Math.round((Math.abs(s.nilai) / dasar) * 100)}% dari ${data[0].nama.toLowerCase()}.` : "Jingga = hasil, cokelat = yang dikurangkan. Ketuk baris untuk melihat porsinya."}
      </p>
    </div>
  );
}

/** Laba rugi di HP: satu bulan sekaligus (pos di kiri, angka di kanan) supaya angkanya tidak terpotong. */
export function LabaRingkas({ kolom, baris }: { kolom: string[]; baris: { label: string; tebal?: boolean; menjorok?: boolean; sel: string[] }[] }) {
  const [pilih, setPilih] = useState<string | null>(null);
  const i = pilih && kolom.includes(pilih) ? kolom.indexOf(pilih) : kolom.length - 1;
  return (
    <div className="lg:hidden print:hidden">
      <div className="mb-2 flex flex-wrap gap-1.5">
        {kolom.map((k, n) => <button key={k} type="button" aria-pressed={i === n} onClick={() => setPilih(k)} className={`tombol-tekan h-8 rounded-pil px-3 text-[12.5px] ${i === n ? "d-tombolEmas font-semibold" : "d-tombolSub"}`}>{k}</button>)}
      </div>
      <dl className="text-[13px]">
        {baris.map((b) => (
          <div key={b.label} className={`flex items-baseline justify-between gap-3 border-b py-2.5 ${b.tebal ? "font-semibold" : ""}`} style={{ borderColor: "var(--d-batang)" }}>
            <dt className={`min-w-0 ${b.menjorok ? "pl-3" : ""}`}>{b.label}</dt>
            <dd className="tabular shrink-0 text-right">{b.sel[i]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Tabel arus kas dengan saringan Semua / Masuk / Keluar. */
export function SaringArah({ kepala, baris }: { kepala: string[]; baris: { kunci: string; arah: "masuk" | "keluar"; sel: React.ReactNode[] }[] }) {
  const [arah, setArah] = useState<"semua" | "masuk" | "keluar">("semua");
  const tampil = baris.filter((b) => arah === "semua" || b.arah === arah);
  return (
    <>
      <div className="k-tanpaCetak mb-3 flex gap-1.5">
        {(["semua", "masuk", "keluar"] as const).map((a) => (
          <button key={a} type="button" aria-pressed={arah === a} onClick={() => setArah(a)} className={`tombol-tekan h-8 rounded-pil px-3 text-[13px] capitalize ${arah === a ? "d-tombolEmas font-semibold" : "d-tombolSub"}`}>{a}</button>
        ))}
      </div>
      {tampil.length === 0 ? <p className="text-[13.5px]" style={redup}>Tidak ada uang {arah === "semua" ? "masuk atau keluar" : arah} di periode ini.</p> : (
        <div className="k-gulir d-gulir overflow-x-auto">
          <table className="k-tabel">
            <thead><tr>{kepala.map((k, i) => <th key={k} className={i === 3 ? "k-angka" : ""}>{k}</th>)}</tr></thead>
            <tbody>{tampil.map((b) => <tr key={b.kunci}>{b.sel.map((s, i) => <td key={i} className={i === 3 ? "k-angka" : ""}>{s}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
