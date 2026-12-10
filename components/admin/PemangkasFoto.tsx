"use client";
import { Minus, Plus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** Rasio kartu ular dan halaman detail (aspect-[4/5]). Hasil potongan memakai rasio yang sama, jadi tampil persis di situs. */
export const RASIO_W = 4;
export const RASIO_H = 5;
const LEBAR_KELUARAN = 1200; // piksel; tinggi mengikuti rasio (1200 x 1500)
const ZOOM_MAKS = 4;

/** Muat gambar dari File atau URL. Foto HP diputar sesuai EXIF; URL luar memakai CORS agar kanvas boleh dibaca. */
async function muatGambar(sumber: File | string): Promise<ImageBitmap> {
  try {
    if (typeof sumber !== "string") return await createImageBitmap(sumber, { imageOrientation: "from-image" });
    const r = await fetch(sumber, { mode: "cors", cache: "no-store" });
    if (!r.ok) throw new Error();
    return await createImageBitmap(await r.blob(), { imageOrientation: "from-image" });
  } catch {
    throw new Error("Foto tidak bisa dibuka. Pakai jpg, png, atau webp.");
  }
}

interface Props {
  /** File baru dari pilihan admin, atau URL foto yang sudah tersimpan (potong ulang). */
  sumber: File | string;
  /** Mis. "Foto 2 dari 5". */
  keterangan?: string;
  /** Blob webp 4:5 bila dipakai, null bila dilewati. */
  onSelesai: (hasil: Blob | null) => void;
}

export function PemangkasFoto({ sumber, keterangan, onSelesai }: Props) {
  const [bmp, setBmp] = useState<ImageBitmap | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [geser, setGeser] = useState({ x: 0, y: 0 }); // posisi pusat gambar relatif pusat bingkai, piksel layar
  const [ukuran, setUkuran] = useState({ w: 0, h: 0 });
  const [proses, setProses] = useState(false);
  const bingkai = useRef<HTMLDivElement>(null);
  const kanvasPratinjau = useRef<HTMLCanvasElement>(null);
  const pointer = useRef(new Map<number, { x: number; y: number }>());
  const awalCubit = useRef<{ jarak: number; zoom: number } | null>(null);

  useEffect(() => {
    let batal = false;
    muatGambar(sumber).then((b) => (batal ? b.close() : setBmp(b)), (e: Error) => !batal && setGalat(e.message));
    return () => { batal = true; };
  }, [sumber]);
  useEffect(() => () => bmp?.close(), [bmp]);

  // fokus ke bingkai: tombol panah, +/- dan Esc langsung bekerja
  useEffect(() => { if (bmp) bingkai.current?.focus({ preventScroll: true }); }, [bmp]);

  // ukuran bingkai (piksel layar) untuk menghitung skala
  useEffect(() => {
    const el = bingkai.current;
    if (!el) return;
    const baca = () => setUkuran({ w: el.clientWidth, h: el.clientHeight });
    baca();
    const ro = new ResizeObserver(baca);
    ro.observe(el);
    return () => ro.disconnect();
  }, [bmp]);

  // skala dasar: gambar menutup penuh bingkai (cover). zoom 1 = pas menutup.
  const skalaDasar = bmp && ukuran.w ? Math.max(ukuran.w / bmp.width, ukuran.h / bmp.height) : 1;
  const skala = skalaDasar * zoom;

  const jepit = useCallback((p: { x: number; y: number }, s: number) => {
    if (!bmp) return p;
    const mx = Math.max(0, (bmp.width * s - ukuran.w) / 2);
    const my = Math.max(0, (bmp.height * s - ukuran.h) / 2);
    return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) };
  }, [bmp, ukuran]);

  const ubahZoom = useCallback((z: number) => {
    const baru = Math.min(ZOOM_MAKS, Math.max(1, z));
    setZoom(baru);
    setGeser((p) => jepit(p, skalaDasar * baru));
  }, [jepit, skalaDasar]);

  // gambar pratinjau di kanvas: sama persis dengan yang akan disimpan
  useEffect(() => {
    const c = kanvasPratinjau.current;
    if (!c || !bmp || !ukuran.w) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(ukuran.w * dpr);
    c.height = Math.round(ukuran.h * dpr);
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, bmp.width, bmp.height,
      (ukuran.w / 2 + geser.x - (bmp.width * skala) / 2) * dpr, (ukuran.h / 2 + geser.y - (bmp.height * skala) / 2) * dpr,
      bmp.width * skala * dpr, bmp.height * skala * dpr);
  }, [bmp, ukuran, geser, skala]);

  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointer.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointer.current.size === 2) {
      const [a, b] = [...pointer.current.values()];
      awalCubit.current = { jarak: Math.hypot(a.x - b.x, a.y - b.y), zoom };
    }
  };
  const onMove = (e: React.PointerEvent) => {
    const lama = pointer.current.get(e.pointerId);
    if (!lama) return;
    pointer.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointer.current.size === 2 && awalCubit.current) {
      const [a, b] = [...pointer.current.values()];
      ubahZoom(awalCubit.current.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / awalCubit.current.jarak));
    } else if (pointer.current.size === 1) {
      setGeser((p) => jepit({ x: p.x + e.clientX - lama.x, y: p.y + e.clientY - lama.y }, skala));
    }
  };
  const onUp = (e: React.PointerEvent) => {
    pointer.current.delete(e.pointerId);
    if (pointer.current.size < 2) awalCubit.current = null;
  };
  const onRoda = (e: React.WheelEvent) => ubahZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
  const onKey = (e: React.KeyboardEvent) => {
    const langkah = e.shiftKey ? 40 : 12;
    const arah: Record<string, [number, number]> = { ArrowLeft: [langkah, 0], ArrowRight: [-langkah, 0], ArrowUp: [0, langkah], ArrowDown: [0, -langkah] };
    if (arah[e.key]) { e.preventDefault(); setGeser((p) => jepit({ x: p.x + arah[e.key][0], y: p.y + arah[e.key][1] }, skala)); }
    else if (e.key === "+" || e.key === "=") ubahZoom(zoom * 1.1);
    else if (e.key === "-") ubahZoom(zoom / 1.1);
    else if (e.key === "Escape") onSelesai(null);
  };

  async function pakai() {
    if (!bmp) return;
    setProses(true);
    // area sumber yang tampak di bingkai (piksel gambar asli)
    const sw = ukuran.w / skala, sh = ukuran.h / skala;
    const sx = bmp.width / 2 + (-ukuran.w / 2 - geser.x) / skala;
    const sy = bmp.height / 2 + (-ukuran.h / 2 - geser.y) / skala;
    const ow = Math.min(LEBAR_KELUARAN, Math.round(sw)); // jangan diperbesar melebihi piksel aslinya
    const oh = Math.round((ow * RASIO_H) / RASIO_W);
    const c = document.createElement("canvas");
    c.width = ow; c.height = oh;
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, ow, oh);
    const ke = (tipe: string, q: number) => new Promise<Blob | null>((r) => c.toBlob(r, tipe, q));
    const webp = await ke("image/webp", 0.85);
    const hasil = webp && webp.type === "image/webp" ? webp : await ke("image/jpeg", 0.86);
    setProses(false);
    if (!hasil) return setGalat("Gagal memproses foto");
    onSelesai(hasil);
  }

  // portal ke body supaya tidak terkurung lapisan (stacking context) panel admin dan tampil di atas menu bawah
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Atur potongan foto" onKeyDown={onKey}
      className="fixed inset-0 z-[200] flex items-end justify-center bg-[rgba(30,20,12,.72)] p-0 sm:items-center sm:p-6">
      <div className="flex max-h-[100dvh] w-full max-w-[520px] flex-col gap-4 overflow-y-auto rounded-t-[26px] bg-krem p-5 sm:rounded-[26px]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold leading-tight">Atur potongan foto</h2>
            {keterangan && <p className="text-[13px] text-mocha-700">{keterangan}</p>}
          </div>
          <button type="button" onClick={() => onSelesai(null)} aria-label="Lewati foto ini" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sand"><X size={18} aria-hidden /></button>
        </div>

        {galat ? (
          <p role="alert" className="rounded-[14px] border border-bata p-4 text-[14px] text-bata">{galat}</p>
        ) : (
          <>
            <div ref={bingkai} tabIndex={0} aria-label="Area foto. Geser untuk memindah, cubit atau gulir untuk zoom, tombol panah juga bisa."
              onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onWheel={onRoda}
              className="relative mx-auto aspect-[4/5] w-full max-w-[min(100%,52dvh)] cursor-grab touch-none select-none overflow-hidden rounded-[18px] bg-linen outline-offset-2 active:cursor-grabbing">
              <canvas ref={kanvasPratinjau} className="absolute inset-0 h-full w-full" aria-hidden />
              {!bmp && <span className="absolute inset-0 flex items-center justify-center text-sm text-mocha-700">Membuka foto…</span>}
              {/* garis bantu sepertiga */}
              <div className="pointer-events-none absolute inset-0 opacity-40" aria-hidden
                style={{ backgroundImage: "linear-gradient(to right, transparent 33%, rgba(255,255,255,.7) 33%, rgba(255,255,255,.7) calc(33% + 1px), transparent calc(33% + 1px), transparent 66%, rgba(255,255,255,.7) 66%, rgba(255,255,255,.7) calc(66% + 1px), transparent calc(66% + 1px)), linear-gradient(to bottom, transparent 33%, rgba(255,255,255,.7) 33%, rgba(255,255,255,.7) calc(33% + 1px), transparent calc(33% + 1px), transparent 66%, rgba(255,255,255,.7) 66%, rgba(255,255,255,.7) calc(66% + 1px), transparent calc(66% + 1px))" }} />
            </div>

            <div className="flex items-center gap-3">
              <button type="button" onClick={() => ubahZoom(zoom / 1.2)} disabled={zoom <= 1} aria-label="Perkecil" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sand disabled:opacity-30"><Minus size={16} aria-hidden /></button>
              <input type="range" min={1} max={ZOOM_MAKS} step={0.01} value={zoom} onChange={(e) => ubahZoom(Number(e.target.value))} aria-label="Zoom" className="h-11 w-full accent-mocha-900" />
              <button type="button" onClick={() => ubahZoom(zoom * 1.2)} disabled={zoom >= ZOOM_MAKS} aria-label="Perbesar" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sand disabled:opacity-30"><Plus size={16} aria-hidden /></button>
            </div>
            <p className="text-center text-[13px] text-mocha-700">Geser foto untuk memilih bagian yang tampil. Rasio sama dengan kartu ular dan halaman detail. Foto aslimu di HP/komputer tidak diubah.</p>
          </>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => onSelesai(null)} className="rounded-pil border border-sand px-6 py-3.5 text-[15px] text-mocha-700">Lewati</button>
          <button type="button" disabled={!bmp || proses || !!galat} onClick={pakai} className="tombol-tekan rounded-pil px-6 py-3.5 text-[15px] font-medium text-krem disabled:opacity-60" style={{ background: "var(--g-tombol)" }}>{proses ? "Memproses…" : "Pakai potongan"}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
