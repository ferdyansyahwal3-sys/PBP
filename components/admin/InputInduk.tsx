"use client";
import { ImagePlus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { cekBerkas, kompresFoto, unggah } from "@/lib/unggah";
import { useToast } from "./Toast";

export type NilaiInduk = { nama: string; morph: string; foto_url: string; mengunggah?: boolean };
export const indukBaru = (): NilaiInduk => ({ nama: "", morph: "", foto_url: "" });
export const indukTerisi = (i: NilaiInduk) => !!(i.nama.trim() || i.morph.trim() || i.foto_url);

const input = "h-[50px] w-full rounded-pil border border-sand bg-putih-hangat px-5 text-[15px]";

/** Satu indukan: nama, morph, foto opsional (Revisi 1, S1c). */
export function InputInduk({ judul, nama, nilai, onUbah, onHapus }: {
  judul: string;
  /** awalan atribut name, untuk fokus saat galat */
  nama: string;
  nilai: NilaiInduk;
  onUbah: (p: Partial<NilaiInduk>) => void;
  onHapus?: () => void;
}) {
  const toast = useToast();
  const ref = useRef<HTMLInputElement>(null);
  const [mengunggah, setMengunggah] = useState(false);

  async function pilih(f: File | undefined) {
    if (!f) return;
    const e = f.type.startsWith("video/") ? "Pilih foto, bukan video" : cekBerkas(f);
    if (e) return toast(e, true);
    setMengunggah(true);
    onUbah({ mengunggah: true });
    try {
      onUbah({ foto_url: await unggah(await kompresFoto(f)), mengunggah: false });
    } catch (x) {
      onUbah({ mengunggah: false });
      toast(x instanceof Error ? x.message : "Upload gagal", true);
    } finally {
      setMengunggah(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <fieldset className="flex flex-col gap-3 rounded-[18px] border border-sand p-4">
      <legend className="px-2 text-sm font-medium">{judul}</legend>
      <div className="flex items-center gap-3">
        <input ref={ref} id={`foto-${nama}`} type="file" accept="image/*" className="sr-only" onChange={(e) => pilih(e.target.files?.[0])} />
        <label htmlFor={`foto-${nama}`} className="relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-[1.5px] border-dashed border-taupe bg-putih-hangat text-center text-[11px] text-mocha-700">
          {nilai.foto_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={nilai.foto_url} alt={`Foto ${judul}`} className="h-full w-full object-cover" />
          ) : mengunggah ? "Mengunggah…" : (
            <span className="flex flex-col items-center gap-1"><ImagePlus size={18} strokeWidth={1.5} aria-hidden /> Foto</span>
          )}
        </label>
        <div className="flex flex-col items-start gap-1 text-[13px] text-mocha-700">
          <span>Foto opsional{nilai.foto_url ? ", ketuk untuk mengganti" : ""}.</span>
          {nilai.foto_url && <button type="button" onClick={() => onUbah({ foto_url: "" })} className="tautan py-1 text-bata">Hapus foto</button>}
        </div>
      </div>
      <input name={nama} aria-label={`Nama ${judul}`} placeholder="Nama indukan" maxLength={80} value={nilai.nama} onChange={(e) => onUbah({ nama: e.target.value })} className={input} />
      <input aria-label={`Morph ${judul}`} placeholder="Morph (opsional)" maxLength={120} value={nilai.morph} onChange={(e) => onUbah({ morph: e.target.value })} className={input} />
      {onHapus && (
        <button type="button" onClick={onHapus} className="inline-flex h-11 items-center gap-1.5 self-start text-[13px] text-bata"><Trash2 size={14} aria-hidden /> Hapus {judul.toLowerCase()}</button>
      )}
    </fieldset>
  );
}
