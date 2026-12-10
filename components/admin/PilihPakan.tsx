"use client";
import { ChevronDown } from "lucide-react";
import { formatJenisPakan, JENIS_PAKAN, KATEGORI_PAKAN, MAKS_PAKAN } from "@/lib/ular-info";
import type { JenisPakan, Pakan } from "@/lib/types";

/** Tiga dropdown pakan (ASF, Rat, Mencit), tiap dropdown maksimal 2 ukuran (PRD v0.13). */
export function PilihPakan({ nilai, onUbah }: { nilai: Pakan; onUbah: (p: Pakan) => void }) {
  return (
    <div className="grid items-start gap-3 lg:col-span-2 lg:grid-cols-3">
      {KATEGORI_PAKAN.map(({ kunci, label, ukuran }) => {
        const pilih = nilai[kunci];
        const penuh = pilih.length >= MAKS_PAKAN;
        return (
          <div key={kunci} className="flex flex-col gap-2">
            <p className="text-sm font-medium">{label}</p>
            <details name="pakan" className="group">
              <summary className="flex min-h-[50px] list-none items-center justify-between gap-3 rounded-[25px] border border-sand bg-putih-hangat px-5 py-2 text-[15px] [&::-webkit-details-marker]:hidden">
                <span className={pilih.length ? "" : "text-mocha-700"}>{pilih.length ? ukuran.filter((u) => pilih.includes(u)).join(", ") : "Tidak dipakai"}</span>
                <ChevronDown size={18} strokeWidth={1.6} aria-hidden className="shrink-0 text-mocha-700 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <fieldset className="mt-2 rounded-[18px] border border-sand bg-putih-hangat px-4 py-2">
                <legend className="sr-only">Ukuran {label}, maksimal {MAKS_PAKAN}</legend>
                {ukuran.map((u) => {
                  const ada = pilih.includes(u);
                  return (
                    <label key={u} className={`flex min-h-11 cursor-pointer items-center gap-3 text-[15px] ${!ada && penuh ? "cursor-not-allowed opacity-45" : ""}`}>
                      <input
                        type="checkbox"
                        checked={ada}
                        disabled={!ada && penuh}
                        onChange={() => onUbah({ ...nilai, [kunci]: ada ? pilih.filter((x) => x !== u) : [...pilih, u] })}
                        className="h-5 w-5 accent-mocha-900"
                      />
                      {u}
                    </label>
                  );
                })}
                <p className="border-t border-sand py-2 text-[13px] text-mocha-700">{pilih.length} dari {MAKS_PAKAN} dipilih</p>
              </fieldset>
            </details>
          </div>
        );
      })}
    </div>
  );
}

/** Dropdown "Jenis": Frozen dan Live, boleh pilih dua-duanya. */
export function PilihJenisPakan({ nilai, onUbah, error }: { nilai: JenisPakan[]; onUbah: (j: JenisPakan[]) => void; error?: string }) {
  return (
    <div className="flex flex-col gap-2 lg:col-span-2 lg:w-[calc((100%-24px)/3)]">
      <p className="text-sm font-medium">Jenis</p>
      <details name="pakan" className="group">
        <summary className="flex min-h-[50px] list-none items-center justify-between gap-3 rounded-[25px] border border-sand bg-putih-hangat px-5 py-2 text-[15px] [&::-webkit-details-marker]:hidden">
          <span className={nilai.length ? "" : "text-mocha-700"}>{formatJenisPakan(nilai) || "Belum diisi"}</span>
          <ChevronDown size={18} strokeWidth={1.6} aria-hidden className="shrink-0 text-mocha-700 transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <fieldset className="mt-2 rounded-[18px] border border-sand bg-putih-hangat px-4 py-2">
          <legend className="sr-only">Jenis pakan, boleh dua-duanya</legend>
          {(Object.keys(JENIS_PAKAN) as JenisPakan[]).map((k) => {
            const ada = nilai.includes(k);
            return (
              <label key={k} className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
                <input type="checkbox" checked={ada} onChange={() => onUbah(ada ? nilai.filter((x) => x !== k) : [...nilai, k])} className="h-5 w-5 accent-mocha-900" />
                {JENIS_PAKAN[k]}
              </label>
            );
          })}
          <p className="border-t border-sand py-2 text-[13px] text-mocha-700">Boleh pilih dua-duanya</p>
        </fieldset>
      </details>
      {error && <p role="alert" className="text-[13px] text-bata">{error}</p>}
    </div>
  );
}
