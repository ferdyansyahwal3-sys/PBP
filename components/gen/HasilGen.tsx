"use client";
import { Info, TriangleAlert } from "lucide-react";
import { formatPeluang } from "@/lib/gen/hitung";
import type { BarisAnak, HasilHitung, TingkatRisiko } from "@/lib/gen/tipe";

export type ModeHasil = "tampilan" | "detail";

const JUDUL_RISIKO: Record<TingkatRisiko, string> = {
  letal: "Risiko letal",
  berat: "Risiko kesehatan berat",
  sedang: "Perlu perhatian",
};

/** Satu baris anak: nama, persen, bar, lalu penanda risiko. Peluang tidak pernah hanya berupa bar. */
function Baris({ b }: { b: BarisAnak }) {
  const pct = Math.max(b.peluang * 100, 0.8);
  return (
    <li className="border-b border-sand py-4 last:border-b-0">
      <div className="flex items-baseline justify-between gap-4">
        <p className="min-w-0 font-display text-[22px] font-semibold leading-[1.1] lg:text-[26px]">{b.nama}</p>
        <p className="tabular shrink-0 text-[17px] font-semibold tracking-[.2px]">{formatPeluang(b.peluang)}</p>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-pil bg-sand" role="img" aria-label={`${formatPeluang(b.peluang)} dari seluruh anak`}>
        <div className="h-full rounded-pil bg-mocha-900" style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>

      {b.risiko.map((r) => (
        <div
          key={`${r.sebab}-${r.efek}`}
          className={`mt-3 flex items-start gap-2.5 rounded-[18px] border p-3 text-[14px] leading-[1.55] ${r.tingkat === "letal" ? "border-bata text-bata" : "border-karamel text-karamel"}`}
          style={{ background: r.tingkat === "letal" ? "#FBEDE9" : "var(--color-linen)" }}
        >
          <TriangleAlert size={18} strokeWidth={1.6} className="mt-[1px] shrink-0" aria-hidden />
          <p>
            <span className="font-medium">{JUDUL_RISIKO[r.tingkat]}.</span>
            {r.efek.trim().toLowerCase() !== "letal" && <span className="text-mocha-900"> {r.efek}.</span>}
            {r.belumPasti && <span className="text-mocha-700"> Sumbernya masih berupa laporan forum, belum dipastikan.</span>}
          </p>
        </div>
      ))}

      {b.belumPasti.map((t) => (
        <p key={t} className="mt-2.5 flex items-start gap-2 text-[13px] leading-[1.5] text-mocha-700">
          <Info size={15} strokeWidth={1.6} className="mt-[2px] shrink-0" aria-hidden />
          <span>{t}</span>
        </p>
      ))}
    </li>
  );
}

export function HasilGen({ hasil, mode, onMode }: { hasil: HasilHitung; mode: ModeHasil; onMode: (m: ModeHasil) => void }) {
  const baris = hasil[mode];
  return (
    <div>
      {hasil.tidakDihitung.length > 0 && (
        <div className="mb-5 flex items-start gap-3 rounded-[22px] border border-karamel bg-linen p-4 text-[15px] leading-[1.6]" role="note">
          <Info size={20} strokeWidth={1.6} className="mt-[2px] shrink-0 text-karamel" aria-hidden />
          <div>
            <p className="font-medium">Data belum pasti, tidak ikut dihitung</p>
            <ul className="mt-1 text-mocha-700">
              {hasil.tidakDihitung.map((x) => (
                <li key={`${x.induk}-${x.gen}`}>
                  {x.gen} (induk {x.induk}): {x.alasan}.
                </li>
              ))}
            </ul>
            <p className="mt-1 text-mocha-700">Peluang di bawah hanya untuk gen lainnya. Gen ini bisa mengubah hasilnya.</p>
          </div>
        </div>
      )}

      {hasil.peluangLetal > 0 && (
        <div className="mb-5 flex items-start gap-3 rounded-[22px] border border-bata p-4 text-[15px] leading-[1.6] text-bata" style={{ background: "#FBEDE9" }} role="note">
          <TriangleAlert size={20} strokeWidth={1.6} className="mt-[2px] shrink-0" aria-hidden />
          <p>
            <span className="font-medium">Sekitar {formatPeluang(hasil.peluangLetal)} anak berisiko letal.</span>{" "}
            <span className="text-mocha-900">Pasangan ini sebaiknya dipertimbangkan lagi sebelum dikawinkan.</span>
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-mocha-700">{baris.length} kemungkinan anak, urut dari peluang terbesar</p>
        <div role="group" aria-label="Cara menampilkan hasil" className="flex gap-2">
          {(
            [
              ["tampilan", "Tampilan luar"],
              ["detail", "Genotipe lengkap"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={mode === k}
              onClick={() => onMode(k)}
              className={`tombol-tekan min-h-[44px] cursor-pointer rounded-pil border px-4 text-[15px] transition-colors duration-150 ${
                mode === k ? "border-mocha-900 font-medium text-krem" : "border-sand bg-putih-hangat hover:border-mocha-700"
              }`}
              style={mode === k ? { background: "var(--g-tombol)" } : undefined}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-[13px] leading-[1.5] text-mocha-700">
        {mode === "tampilan"
          ? "Anak het dan normal tidak bisa dibedakan dari luar, jadi digabung dan ditulis sebagai persen pos het."
          : "Het dan normal dipisah. Berguna bila induknya sudah terbukti lewat proof breeding."}
      </p>

      <ol className="mt-2" aria-label="Kemungkinan anak">
        {baris.map((b) => <Baris key={b.nama} b={b} />)}
      </ol>
    </div>
  );
}
