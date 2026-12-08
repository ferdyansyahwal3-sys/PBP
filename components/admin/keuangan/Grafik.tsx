"use client";
import { useState } from "react";
import { formatRupiah } from "@/lib/format";

export interface Seri { nama: string; warna: string; nilai: number[] }
export const singkat = (n: number) => {
  const a = Math.abs(n), t = n < 0 ? "−" : "";
  return t + (a >= 1_000_000 ? `${+(a / 1_000_000).toFixed(1)} jt` : a >= 1_000 ? `${Math.round(a / 1_000)} rb` : String(a));
};
function bulat(n: number) {
  if (n <= 0) return 0;
  const p = 10 ** Math.floor(Math.log10(n));
  return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * p).find((v) => v >= n)!;
}

/** Garis atau batang berkelompok per bulan, satu sumbu. Sentuh/arahkan ke bulan untuk melihat angkanya; tabel angka tersedia di bawah. */
export function GrafikBulanan({ jenis, label, seri: semuaSeri, judul, format = "rupiah" }: { format?: "rupiah" | "jumlah"; jenis: "garis" | "batang"; label: string[]; seri: Seri[]; judul: string }) {
  const tulis = (v: number) => (format === "rupiah" ? formatRupiah(v) : String(v));
  const [tip, setTip] = useState<number | null>(null);
  const [mati, setMati] = useState<string[]>([]);
  const seri = semuaSeri.filter((s) => !mati.includes(s.nama));
  const alih = (n: string) => setMati((m) => (m.includes(n) ? m.filter((x) => x !== n) : seri.length > 1 ? [...m, n] : m));
  const semua = seri.flatMap((s) => s.nilai);
  const atas = bulat(Math.max(...semua, 0)) || 1_000_000;
  const bawah = -bulat(-Math.min(...semua, 0)) || 0;
  const n = label.length;
  const aktif = tip ?? n - 1; // seperti Dashboard: bulan terakhir menonjol sampai kursor pindah
  const y = (v: number) => ((atas - v) / (atas - bawah)) * 100;
  // Bidang grafik diberi jarak kiri 17px (sejajar titik legenda). Garis: titik pertama di tepi; batang: di tengah kolomnya.
  const garis = jenis === "garis" && n > 1;
  const x = (i: number) => (garis ? i / (n - 1) : (i + 0.5) / n) * 100;
  const kolom = (i: number) => ({ left: `${x(i)}%`, width: `${100 / (garis ? n - 1 : n)}%` });
  const lewati = Math.ceil(n / 7);
  return (
    <div>
      {semuaSeri.length > 1 && (
        <ul className="mb-3 flex flex-wrap gap-1.5 text-[12.5px]">
          {semuaSeri.map((s) => (
            <li key={s.nama}>
              <button type="button" aria-pressed={!mati.includes(s.nama)} onClick={() => alih(s.nama)} className="d-tombolSub tombol-tekan flex h-8 items-center gap-1.5 rounded-pil px-3" style={mati.includes(s.nama) ? { opacity: 0.45 } : undefined}>
                <i className="h-2.5 w-2.5 rounded-full" style={{ background: s.warna }} aria-hidden />{s.nama}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <div className={`relative h-[210px] min-w-0 flex-1 ml-[17px] ${garis ? "mr-2" : ""}`} role="img" aria-label={judul} onPointerLeave={() => setTip(null)}>
          {[atas, atas / 2, 0, ...(bawah < 0 ? [bawah] : [])].map((v) => <i key={v} className="absolute inset-x-0 border-t border-dashed" style={{ top: `${y(v)}%`, borderColor: "var(--d-trek)" }} aria-hidden />)}
          {jenis === "garis" ? (
            <>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
                {seri.map((s) => <polyline key={s.nama} points={s.nilai.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={s.warna} strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
              </svg>
              {seri.map((s) => s.nilai.map((v, i) => <i key={s.nama + i} className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all ${aktif === i ? "k-nyala h-3.5 w-3.5" : "h-2 w-2"}`} style={{ left: `${x(i)}%`, top: `${y(v)}%`, background: s.warna }} aria-hidden />))}
            </>
          ) : (
            seri.map((s, k) => s.nilai.map((v, i) => v === 0 ? null : (
              <i key={s.nama + i} className={`absolute rounded-full transition-[background] duration-200 ${aktif === i ? "k-nyala" : ""}`} style={{ background: aktif === i ? s.warna : "var(--d-batang)", top: `${y(Math.max(v, 0))}%`, height: `${Math.abs(y(v) - y(0))}%`, width: `min(18px, ${64 / n / seri.length}%)`, left: `calc(${x(i)}% + (${k} - ${seri.length / 2}) * (min(18px, ${64 / n / seri.length}%) + 2px))` }} aria-hidden />
            )))
          )}
          <div className="absolute inset-0">
            {label.map((l, i) => <button key={l + i} type="button" className="absolute inset-y-0 -translate-x-1/2" style={kolom(i)} aria-label={`${l}: ${seri.map((s) => `${s.nama} ${tulis(s.nilai[i])}`).join(", ")}`} onPointerEnter={() => setTip(i)} onFocus={() => setTip(i)} onClick={() => setTip(i)} />)}
          </div>
          {tip !== null && (
            <span className="d-tip pointer-events-none absolute top-0 z-10 w-max rounded-[10px] px-2.5 py-1.5 text-[11.5px] leading-snug" style={tip < n / 2 ? { left: `${x(tip)}%` } : { right: `${100 - x(tip)}%` }}>
              <b className="block">{label[tip]}</b>
              {seri.map((s) => <span key={s.nama} className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: s.warna }} aria-hidden />{s.nama} {tulis(s.nilai[tip])}</span>)}
            </span>
          )}
        </div>
        <div className="relative h-[210px] w-9 shrink-0 text-right text-[11px]" style={{ color: "var(--d-redup)" }} aria-hidden>
          {[atas, 0, ...(bawah < 0 ? [bawah] : [])].map((v) => <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(v)}%` }}>{singkat(v)}</span>)}
        </div>
      </div>
      <div className={`relative mt-1.5 h-[18px] text-[12px] ml-[17px] ${garis ? "mr-[52px]" : "mr-11"}`} style={{ color: "var(--d-redup)" }} aria-hidden>
        {label.map((l, i) => <span key={l + i} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${x(i)}%`, ...(aktif === i ? { color: "var(--d-teks)", fontWeight: 600 } : {}) }}>{(n - 1 - i) % lewati === 0 ? l : ""}</span>)}
      </div>
      <details className="k-tanpaCetak mt-2 text-[13px]">
        <summary className="cursor-pointer" style={{ color: "var(--d-redup)" }}>Lihat angka</summary>
        <div className="k-gulir d-gulir overflow-x-auto">
          <table className="k-tabel">
            <thead><tr><th>Bulan</th>{seri.map((s) => <th key={s.nama} className="k-angka">{s.nama}</th>)}</tr></thead>
            <tbody>{label.map((l, i) => <tr key={l + i}><td>{l}</td>{seri.map((s) => <td key={s.nama} className="k-angka">{tulis(s.nilai[i])}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
