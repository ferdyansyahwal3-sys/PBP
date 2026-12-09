"use client";
import { useState } from "react";
import { formatRupiah } from "@/lib/format";
import { redup, rp } from "./Bagian";
import { useBatasBaris } from "./gulir";
import { singkat } from "./Grafik";

type Data = { nama: string; nilai: number };
type Format = "rupiah" | "jumlah";
const tulis = (n: number, f: Format) => (f === "rupiah" ? rp(n) : String(n));
const WARNA = ["var(--k-1)", "var(--k-2)", "var(--k-3)"];

/** Batang mendatar; ketuk/arahkan untuk melihat porsinya. `onPilih` membuat baris jadi tombol saring. */
export function BatangMendatar({ data, format, kosong, pilih, onPilih, batas }: { data: Data[]; format: Format; kosong: string; pilih?: string; onPilih?: (nama: string) => void; batas?: { hp: number; laptop: number } }) {
  const [aktif, setAktif] = useState<string | null>(null);
  const daftar = useBatasBaris(batas?.hp ?? 0, batas?.laptop ?? 0);
  if (!data.length) return <p className="text-[13.5px]" style={redup}>{kosong}</p>;
  const maks = Math.max(...data.map((d) => d.nilai), 1);
  const total = data.reduce((a, d) => a + d.nilai, 0);
  const sorot = aktif ?? (pilih || data[0].nama);
  return (
    <ul ref={daftar} className="d-gulir flex flex-col gap-1" onPointerLeave={() => setAktif(null)}>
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
          <span className="mt-1 max-w-[56px] text-[10px] leading-tight lg:max-w-[70px] lg:text-[11px]" style={redup}>{aktif === null ? tengah.label : `${data[aktif].nama} · ${persen(aktif)}%`}</span>
        </span>
      </div>
      <ul className="min-w-0 flex-1 text-[13px] lg:text-[14px]">
        {data.map((d, i) => format === "jumlah" ? (
          // Jumlah (angka pendek): sebaris dengan namanya, di bawahnya hanya persentase.
          <li key={d.nama} className="cursor-default py-1 pl-1 pr-7 lg:pr-4" onPointerEnter={() => setAktif(i)} onClick={() => setAktif(i)}>
            <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: WARNA[i] }} aria-hidden /><span className="min-w-0 flex-1 truncate">{d.nama}</span><b className="tabular shrink-0 font-semibold">{d.nilai}</b></span>
            <span className="tabular block pl-[18px] text-[12px]" style={redup}>{persen(i)}%</span>
          </li>
        ) : (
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

/** Omzet kotor terbagi ke mana: satu batang bersegmen (biaya + sisa untung) dengan rinciannya di bawah. */
export function BagiOmzet({ omzet, potongan, laba }: { omzet: number; potongan: { nama: string; nilai: number; warna: string }[]; laba: number }) {
  const [aktif, setAktif] = useState<string | null>(null);
  const baris = [...potongan, { nama: laba < 0 ? "Rugi bersih" : "Laba bersih", nilai: laba, warna: "var(--k-1)" }];
  const total = baris.reduce((a, x) => a + Math.max(x.nilai, 0), 0);
  const redupkan = (n: string) => (aktif && aktif !== n ? 0.3 : 1);
  return (
    <div onPointerLeave={() => setAktif(null)}>
      <p className="text-[12.5px]" style={redup}>Omzet kotor</p>
      <p className="tabular text-[24px] font-semibold leading-tight">{rp(omzet)}</p>
      <div className="mt-3 flex h-5 gap-[2px] rounded-full" style={{ background: "var(--d-trek)" }} aria-hidden>
        {baris.map((x) => x.nilai > 0 && <i key={x.nama} onPointerEnter={() => setAktif(x.nama)} className={`h-full transition-opacity first:rounded-l-full last:rounded-r-full ${aktif === x.nama ? "k-nyala relative rounded-[4px]" : ""}`} style={{ width: `${(x.nilai / total) * 100}%`, background: x.warna, opacity: redupkan(x.nama) }} />)}
      </div>
      <ul className="mt-4 text-[13.5px]">
        {baris.map((x, i) => (
          <li key={x.nama}>
            <button type="button" onPointerEnter={() => setAktif(x.nama)} onFocus={() => setAktif(x.nama)} onClick={() => setAktif(x.nama)} className={`flex w-full items-center gap-2.5 py-2.5 text-left transition-opacity ${i === potongan.length ? "border-t font-semibold" : ""}`} style={{ borderColor: "var(--d-batang)", opacity: redupkan(x.nama) }}>
              <i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: x.warna }} aria-hidden />
              <span className="min-w-0 flex-1">{x.nama}</span>
              <span className="text-[12px] tabular" style={redup}>{omzet > 0 ? `${Math.round((x.nilai / omzet) * 100)}%` : ""}</span>
              <span className="tabular w-[92px] shrink-0 text-right">{rp(x.nilai)}</span>
            </button>
          </li>
        ))}
      </ul>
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
