"use client";
import { KepalaHalaman } from "./KepalaHalaman";
import { AlertCircle, ArrowLeft, ArrowRight, Crop, ImagePlus, Play, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { simpanUlarAksi } from "@/app/admin/(panel)/ular/aksi";
import { slugify, titikRibuan } from "@/lib/format";
import { cekBerkas, posterVideo, unggah } from "@/lib/unggah";
import { BATAS_VIDEO_MB } from "@/lib/media";
import type { Induk, Pakan, UlarAdmin } from "@/lib/types";
import { hariIni, JENIS_PAKAN, MAKS_JANTAN, pakanKosong } from "@/lib/ular-info";
import { indukBaru, indukTerisi, InputInduk, type NilaiInduk } from "./InputInduk";
import { PemangkasFoto } from "./PemangkasFoto";
import { PilihPakan } from "./PilihPakan";
import { TombolAnalisisAI } from "./TombolAnalisisAI";
import { useToast } from "./Toast";

interface Item { key: string; tipe: "foto" | "video"; url: string; poster_url: string | null; progress: number; status: "unggah" | "ok" | "gagal"; pratinjau?: string; pesan?: string }

const input = "h-[50px] w-full rounded-pil border border-sand bg-putih-hangat px-5 text-[15px]";
const area = "w-full rounded-[22px] border border-sand bg-putih-hangat px-5 py-3.5 text-[15px]";

function Field({ label, error, hint, children, lebar }: { label: string; error?: string; hint?: string; children: React.ReactNode; lebar?: boolean }) {
  return (
    <label className={`flex flex-col gap-2 text-sm font-medium ${lebar ? "lg:col-span-2" : ""}`}>
      {label}
      {children}
      {hint && !error && <span className="text-[13px] font-normal text-mocha-700">{hint}</span>}
      {error && <span role="alert" className="flex items-center gap-1.5 text-[13px] font-normal text-bata"><AlertCircle size={14} aria-hidden /> {error}</span>}
    </label>
  );
}
function Bagian({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <section className="d-kaca p-5 lg:p-7">
      <h2 className="mb-5 font-display text-2xl font-semibold">{judul}</h2>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">{children}</div>
    </section>
  );
}

const keNilai = (i: Induk | null | undefined): NilaiInduk => ({ nama: i?.nama ?? "", foto_url: i?.foto_url ?? "" });
const keData = (i: NilaiInduk) => ({ nama: i.nama, foto_url: i.foto_url });

export function FormUlar({ ular }: { ular?: UlarAdmin }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, mulai] = useTransition();
  const [dirty, setDirty] = useState(false);
  const [slugManual, setSlugManual] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const [v, setV] = useState({
    nama: ular?.nama ?? "", slug: ular?.slug ?? "",
    jenis_kelamin: (ular?.jenis_kelamin ?? "Belum diketahui") as string, tanggal_lahir: ular?.tanggal_lahir ?? "", berat_gram: ular ? String(ular.berat_gram) : "",
    harga: ular ? String(ular.harga) : "", harga_coret: ular?.harga_coret ? String(ular.harga_coret) : "", pakan_jenis: ular?.pakan_jenis ?? "", status_dasar: ular?.status_dasar ?? "tersedia",
    po_estimasi_tanggal: ular?.po_estimasi_tanggal ?? "", minus_info: ular?.minus_info ?? "",
    deskripsi: ular?.deskripsi ?? "", tampil: ular?.tampil ?? true, unggulan_urutan: ular?.unggulan_urutan ? String(ular.unggulan_urutan) : "",
    catatan_internal: ular?.catatan_internal ?? "", modal: ular?.modal != null ? String(ular.modal) : "",
  });
  const [media, setMedia] = useState<Item[]>(
    (ular?.media ?? []).map((m) => ({ key: m.id, tipe: m.tipe, url: m.url, poster_url: m.poster_url, progress: 1, status: "ok" as const })),
  );
  const [pakan, setPakan] = useState<Pakan>(ular?.pakan ?? pakanKosong());
  const [betina, setBetina] = useState<NilaiInduk>(keNilai(ular?.parent_betina));
  const [jantan, setJantan] = useState<(NilaiInduk & { key: string })[]>(
    (ular?.parent_jantan.length ? ular.parent_jantan : [null]).map((i, n) => ({ ...keNilai(i), key: `j${n}` })),
  );
  const fileRef = useRef<HTMLInputElement>(null);
  // jendela potong foto: satu per satu; janji selesai saat admin menekan Pakai atau Lewati
  const [pangkas, setPangkas] = useState<{ id: string; sumber: File | string; ket?: string; selesai: (b: Blob | null) => void } | null>(null);
  const mintaPangkas = (sumber: File | string, ket?: string) =>
    new Promise<Blob | null>((ok) => setPangkas({ id: crypto.randomUUID(), sumber, ket, selesai: (b) => { setPangkas(null); ok(b); } }));
  const set = <K extends keyof typeof v>(k: K, nilai: (typeof v)[K]) => {
    setV((x) => ({ ...x, [k]: nilai }));
    setDirty(true);
  };

  useEffect(() => {
    if (!dirty) return;
    const f = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [dirty]);

  const ubahItem = (key: string, p: Partial<Item>) => setMedia((m) => m.map((i) => (i.key === key ? { ...i, ...p } : i)));

  async function tambah(files: FileList | null) {
    if (!files) return;
    let video = media.filter((m) => m.tipe === "video").length;
    const daftar = Array.from(files);
    const jumlahFoto = daftar.filter((f) => !f.type.startsWith("video/")).length;
    let noFoto = 0;
    for (const f of daftar) {
      const e = cekBerkas(f);
      if (e) { toast(e, true); continue; }
      const isVideo = f.type.startsWith("video/");
      if (isVideo && video >= 2) { toast("Maksimal 2 video per ular", true); continue; }
      if (isVideo) video++;
      let hasilPotong: Blob | null = null;
      if (!isVideo) {
        noFoto++;
        try { hasilPotong = await mintaPangkas(f, jumlahFoto > 1 ? `Foto ${noFoto} dari ${jumlahFoto}` : undefined); } catch { hasilPotong = null; }
        if (!hasilPotong) continue; // dilewati atau tidak terbaca
      }
      const key = crypto.randomUUID();
      setDirty(true);
      setMedia((m) => [...m, { key, tipe: isVideo ? "video" : "foto", url: "", poster_url: null, progress: 0, status: "unggah", pratinjau: hasilPotong ? URL.createObjectURL(hasilPotong) : undefined }]);
      try {
        if (isVideo) {
          const poster = await posterVideo(f);
          const posterUrl = await unggah(poster);
          const url = await unggah(f, (p) => ubahItem(key, { progress: p }));
          ubahItem(key, { url, poster_url: posterUrl, status: "ok", progress: 1 });
        } else {
          const url = await unggah(hasilPotong!, (p) => ubahItem(key, { progress: p }));
          ubahItem(key, { url, status: "ok", progress: 1 });
        }
      } catch (x) {
        ubahItem(key, { status: "gagal", pesan: x instanceof Error ? x.message : "Gagal" });
        toast(x instanceof Error ? x.message : "Upload gagal", true);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  async function potongUlang(m: Item) {
    const lama = { url: m.url, pratinjau: m.pratinjau };
    const blob = await mintaPangkas(m.url).catch((x) => { toast(x instanceof Error ? x.message : "Foto tidak bisa dibuka", true); return null; });
    if (!blob) return;
    setDirty(true);
    ubahItem(m.key, { status: "unggah", progress: 0, pratinjau: URL.createObjectURL(blob) });
    try {
      const url = await unggah(blob, (p) => ubahItem(m.key, { progress: p }));
      ubahItem(m.key, { url, status: "ok", progress: 1 });
    } catch (x) {
      ubahItem(m.key, { ...lama, status: "ok", progress: 1 });
      toast(x instanceof Error ? x.message : "Upload gagal", true);
    }
  }

  const geser = (i: number, d: -1 | 1) => {
    setDirty(true);
    setMedia((m) => { const n = [...m]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });
  };

  // slug mengikuti nama; selama nama belum diubah, alamat lama dipertahankan supaya link yang sudah dibagikan tetap hidup
  const slugEfektif = slugManual ? v.slug : ular && v.nama === ular.nama ? ular.slug : slugify(v.nama);

  const simpan = (lagi: boolean) => {
    if (media.some((m) => m.status === "unggah") || betina.mengunggah || jantan.some((j) => j.mengunggah)) return toast("Tunggu upload selesai dulu", true);
    const payload = {
      id: ular?.id, nama: v.nama, slug: slugEfektif,
      jenis_kelamin: v.jenis_kelamin, tanggal_lahir: v.tanggal_lahir, berat_gram: v.berat_gram,
      harga: v.harga, harga_coret: v.harga_coret || null, pakan_jenis: v.pakan_jenis || null, status_dasar: v.status_dasar, po_estimasi_tanggal: v.status_dasar === "po" ? v.po_estimasi_tanggal : "",
      parent_betina: indukTerisi(betina) ? keData(betina) : null, parent_jantan: jantan.filter(indukTerisi).map(keData), pakan, minus_info: v.minus_info,
      deskripsi: v.deskripsi, tampil: v.tampil,
      unggulan_urutan: v.unggulan_urutan ? Number(v.unggulan_urutan) : null,
      catatan_internal: v.catatan_internal, modal: v.modal === "" ? null : v.modal,
      media: media.filter((m) => m.status === "ok").map((m) => ({ tipe: m.tipe, url: m.url, poster_url: m.poster_url })),
    };
    mulai(async () => {
      const h = await simpanUlarAksi(payload);
      if (!h.ok) {
        setErr(h.errors ?? {});
        toast(h.error, true);
        const pertama = h.errors && Object.keys(h.errors)[0];
        if (pertama) document.getElementsByName(pertama)[0]?.focus();
        return;
      }
      setErr({});
      setDirty(false);
      toast(ular ? "Perubahan disimpan" : "Ular ditambahkan");
      router.push(lagi ? "/admin/ular/baru" : "/admin/ular");
      router.refresh();
    });
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); simpan(false); }} className="mx-auto flex max-w-[960px] flex-col gap-6" noValidate>
      <KepalaHalaman>
        <Link href="/admin/ular" className="tautan mb-3 inline-flex items-center gap-1.5 text-sm" style={{ color: "var(--d-redup)" }}><ArrowLeft size={15} aria-hidden /> Daftar ular</Link>
        <h1 className="font-display text-[36px] font-semibold leading-none lg:text-[44px]">{ular ? "Edit ular" : "Tambah ular"}</h1>
      </KepalaHalaman>

      <Bagian judul="Identitas">
        <Field label="Nama *" error={err.nama}><input name="nama" value={v.nama} onChange={(e) => set("nama", e.target.value)} className={input} /></Field>
        <Field label="Slug (alamat halaman)" error={err.slug} hint={`/ular/${slugEfektif || "…"}`}>
          <input name="slug" value={slugEfektif} onChange={(e) => { setSlugManual(true); set("slug", slugify(e.target.value)); }} className={input} />
        </Field>
        <Field label="Jenis kelamin *" error={err.jenis_kelamin}>
          <select name="jenis_kelamin" value={v.jenis_kelamin} onChange={(e) => set("jenis_kelamin", e.target.value)} className={input}>
            <option>Jantan</option><option>Betina</option><option>Belum diketahui</option>
          </select>
        </Field>
      </Bagian>

      <Bagian judul="Fisik">
        <Field label="Tanggal lahir" error={err.tanggal_lahir} hint="Pilih dari kalender"><input name="tanggal_lahir" type="date" max={hariIni()} value={v.tanggal_lahir} onChange={(e) => set("tanggal_lahir", e.target.value)} className={input} /></Field>
        <Field label="Berat (gram) *" error={err.berat_gram}><input name="berat_gram" inputMode="numeric" value={v.berat_gram} onChange={(e) => set("berat_gram", e.target.value.replace(/\D/g, ""))} className={input} /></Field>
      </Bagian>

      <Bagian judul="Pakan">
        <p className="text-[13px] text-mocha-700 lg:col-span-2">Pilih ukuran yang dimakan, maksimal 2 per kategori. Yang kosong tidak tampil di web.</p>
        {err.pakan && <p role="alert" className="flex items-center gap-1.5 text-[13px] text-bata lg:col-span-2"><AlertCircle size={14} aria-hidden /> {err.pakan}</p>}
        <PilihPakan nilai={pakan} onUbah={(p) => { setPakan(p); setDirty(true); }} />
        <Field label="Jenis" error={err.pakan_jenis}>
          <select name="pakan_jenis" value={v.pakan_jenis} onChange={(e) => set("pakan_jenis", e.target.value as typeof v.pakan_jenis)} className={input}>
            <option value="">Belum diisi</option>
            {Object.entries(JENIS_PAKAN).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </Field>
      </Bagian>

      <Bagian judul="Indukan">
        <p className="text-[13px] text-mocha-700 lg:col-span-2">Satu betina dan sampai {MAKS_JANTAN} jantan. Kosongkan bila tidak diketahui.</p>
        {(err.parent_betina || err.parent_jantan) && <p role="alert" className="flex items-center gap-1.5 text-[13px] text-bata lg:col-span-2"><AlertCircle size={14} aria-hidden /> {err.parent_betina ?? err.parent_jantan}</p>}
        <InputInduk judul="Betina" nama="parent_betina" nilai={betina} onUbah={(p) => { setBetina((x) => ({ ...x, ...p })); setDirty(true); }} />
        {jantan.map((j, n) => (
          <InputInduk
            key={j.key}
            judul={jantan.length > 1 ? `Jantan ${n + 1}` : "Jantan"}
            nama={n === 0 ? "parent_jantan" : `parent_jantan_${n}`}
            nilai={j}
            onUbah={(p) => { setJantan((x) => x.map((y) => (y.key === j.key ? { ...y, ...p } : y))); setDirty(true); }}
            onHapus={jantan.length > 1 ? () => { setJantan((x) => x.filter((y) => y.key !== j.key)); setDirty(true); } : undefined}
          />
        ))}
        {jantan.length < MAKS_JANTAN && (
          <button type="button" onClick={() => { setJantan((x) => [...x, { ...indukBaru(), key: crypto.randomUUID() }]); setDirty(true); }} className="min-h-14 self-stretch rounded-[18px] border-[1.5px] border-dashed border-taupe text-[15px] font-medium">+ Tambah jantan kedua</button>
        )}
      </Bagian>

      <Bagian judul="Penjualan">
        <Field label="Harga (Rp) *" error={err.harga}><input name="harga" inputMode="numeric" value={titikRibuan(String(v.harga))} onChange={(e) => set("harga", e.target.value.replace(/\D/g, ""))} className={input} /></Field>
        <Field label="Harga coret (Rp)" error={err.harga_coret} hint="Opsional, untuk promo. Tampil dicoret di web dan harus lebih besar dari harga. Pembeli tetap membayar harga asli."><input name="harga_coret" inputMode="numeric" value={titikRibuan(v.harga_coret)} onChange={(e) => set("harga_coret", e.target.value.replace(/\D/g, ""))} className={input} /></Field>
        <Field label="Status dasar" error={err.status_dasar}>
          <select name="status_dasar" value={v.status_dasar} onChange={(e) => set("status_dasar", e.target.value as "tersedia" | "po")} className={input}>
            <option value="tersedia">Tersedia (Ready)</option><option value="po">PO</option>
          </select>
        </Field>
        {v.status_dasar === "po" && (
          <Field label="Estimasi tersedia *" error={err.po_estimasi_tanggal} hint="Perkiraan tanggal ular siap"><input name="po_estimasi_tanggal" type="date" value={v.po_estimasi_tanggal} onChange={(e) => set("po_estimasi_tanggal", e.target.value)} className={input} /></Field>
        )}
        <Field label="Urutan unggulan" hint="Ular besar di beranda. Konsep 1 memakai nomor 1–3, Konsep 2 dan 3 hanya nomor 1. Memilih nomor yang sudah dipakai memindahkannya.">
          <select name="unggulan_urutan" value={v.unggulan_urutan} onChange={(e) => set("unggulan_urutan", e.target.value)} className={input}>
            <option value="">Bukan unggulan</option><option value="1">1</option><option value="2">2</option><option value="3">3</option>
          </select>
        </Field>
        <label className="flex items-center gap-3 self-end pb-3 text-[15px] font-medium">
          <input type="checkbox" checked={v.tampil} onChange={(e) => set("tampil", e.target.checked)} className="h-[22px] w-[22px] rounded-lg border-[1.5px] border-mocha-700 accent-mocha-900" />
          Tampilkan di katalog
        </label>
      </Bagian>

      <section className="d-kaca p-5 lg:p-7">
        <h2 className="mb-1 font-display text-2xl font-semibold">Foto dan video</h2>
        <p className="mb-5 text-[13px] text-mocha-700">{`Media pertama jadi cover. Setiap foto bisa digeser dan di-zoom dulu sebelum disimpan (rasio sama dengan kartu ular), lalu dikecilkan otomatis. Video maksimal ${BATAS_VIDEO_MB} MB, 2 per ular.`}</p>
        {err.media && <p role="alert" className="mb-3 flex items-center gap-1.5 text-[13px] text-bata"><AlertCircle size={14} aria-hidden /> {err.media}</p>}
        <input ref={fileRef} type="file" multiple accept="image/*,video/mp4,video/webm,video/quicktime" className="sr-only" id="berkas" onChange={(e) => tambah(e.target.files)} />
        <label htmlFor="berkas" className="flex cursor-pointer flex-col items-center gap-2 rounded-[22px] border-[1.5px] border-dashed border-taupe bg-putih-hangat p-7 text-center text-[15px] text-mocha-700">
          <ImagePlus size={26} strokeWidth={1.4} aria-hidden /> Pilih foto atau video dari HP / komputer
        </label>
        {media.length > 0 && (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {media.map((m, i) => (
              <li key={m.key} className="relative">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-linen">
                  {(m.pratinjau || m.poster_url || (m.tipe === "foto" && m.url)) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.pratinjau ?? m.poster_url ?? m.url} alt={`Media ${i + 1}`} className="h-full w-full object-cover" />
                  )}
                  {m.tipe === "foto" && m.status === "ok" && (
                    <button type="button" onClick={() => potongUlang(m)} aria-label="Atur potongan foto" className="absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-full bg-krem/90 text-mocha-900 shadow"><Crop size={17} aria-hidden /></button>
                  )}
                  {m.tipe === "video" && <Play size={22} fill="currentColor" className="absolute inset-0 m-auto text-krem drop-shadow" aria-hidden />}
                  {i === 0 && m.status === "ok" && <span className="absolute left-2 top-2 rounded-pil bg-krem px-2.5 py-0.5 text-[11px] font-semibold">Cover</span>}
                  {m.status !== "ok" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-end bg-[rgba(251,243,228,.7)] p-2 text-center text-xs">
                      {m.status === "gagal" ? <span className="font-medium text-bata">{m.pesan ?? "Gagal"}</span> : (
                        <div className="w-full"><div className="h-1.5 overflow-hidden rounded-pil bg-sand"><div className="h-full bg-mocha-900 transition-[width]" style={{ width: `${Math.round(m.progress * 100)}%` }} /></div><span className="tabular">Mengunggah {Math.round(m.progress * 100)}%</span></div>
                      )}
                    </div>
                  )}
                </div>
                <div className="mt-1.5 flex justify-between">
                  <button type="button" disabled={i === 0} onClick={() => geser(i, -1)} aria-label="Geser ke kiri" className="flex h-11 w-11 items-center justify-center rounded-full border border-sand disabled:opacity-30"><ArrowLeft size={16} aria-hidden /></button>
                  <button type="button" onClick={() => { setDirty(true); setMedia((x) => x.filter((y) => y.key !== m.key)); }} aria-label="Hapus media" className="flex h-11 w-11 items-center justify-center rounded-full border border-bata text-bata"><Trash2 size={16} aria-hidden /></button>
                  <button type="button" disabled={i === media.length - 1} onClick={() => geser(i, 1)} aria-label="Geser ke kanan" className="flex h-11 w-11 items-center justify-center rounded-full border border-sand disabled:opacity-30"><ArrowRight size={16} aria-hidden /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Bagian judul="Deskripsi">
        <Field label="Deskripsi (tampil di web)" lebar><textarea name="deskripsi" rows={5} value={v.deskripsi} onChange={(e) => set("deskripsi", e.target.value)} className={area} /></Field>
        <div className="min-w-0 lg:col-span-2">
          <TombolAnalisisAI nama={v.nama} morph={v.nama} deskripsiSaatIni={v.deskripsi} onHasil={(t) => set("deskripsi", t)} />
        </div>
        <Field label="Keterangan minus (tampil di web)" error={err.minus_info} hint="Kosongkan bila ular tidak punya minus. Bila diisi, ular ditandai minus." lebar><textarea name="minus_info" rows={3} maxLength={1000} value={v.minus_info} onChange={(e) => set("minus_info", e.target.value)} className={area} /></Field>
      </Bagian>

      <Bagian judul="Internal (tidak tampil di web)">
        <Field label="Catatan internal" hint="Asal, induk, riwayat makan, kesehatan" lebar><textarea name="catatan_internal" rows={4} value={v.catatan_internal} onChange={(e) => set("catatan_internal", e.target.value)} className={area} /></Field>
        <Field label="Modal (Rp)" hint="Opsional, untuk laba di Keuangan nanti"><input name="modal" inputMode="numeric" value={titikRibuan(String(v.modal))} onChange={(e) => set("modal", e.target.value.replace(/\D/g, ""))} className={input} /></Field>
      </Bagian>

      <div className="d-kaca grid grid-cols-2 gap-2.5 p-3 lg:flex lg:flex-wrap">
        <button disabled={pending} className="tombol-tekan rounded-pil px-8 py-3.5 text-[15px] font-medium text-krem disabled:opacity-60" style={{ background: "var(--g-tombol)" }}>{pending ? "Menyimpan…" : "Simpan"}</button>
        {!ular && <button type="button" disabled={pending} onClick={() => simpan(true)} className="order-last col-span-2 rounded-pil border border-mocha-900 px-6 py-3.5 text-[15px] font-medium disabled:opacity-60 lg:order-none">Simpan &amp; tambah lagi</button>}
        <Link href="/admin/ular" className="rounded-pil border border-sand px-6 py-3.5 text-center text-[15px] text-mocha-700 lg:border-transparent">Batal</Link>
      </div>
      {pangkas && <PemangkasFoto key={pangkas.id} sumber={pangkas.sumber} keterangan={pangkas.ket} onSelesai={pangkas.selesai} />}
    </form>
  );
}
