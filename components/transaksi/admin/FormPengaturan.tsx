"use client";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { simpanKontakAksi, simpanOngkirAksi, simpanRekeningAksi } from "@/app/admin/(panel)/pengaturan/aksi";
import { formatRupiah } from "@/lib/format";
import type { PengaturanTransaksi, Region, Rekening, Tarif } from "@/lib/hitung/types";
import { inputAdmin, tombolOutline, tombolUtama } from "./Dialog";

const TAB = [["pembayaran", "Pembayaran"], ["kontak", "Kontak"], ["ongkir", "Ongkir"]] as const;
const bg = { background: "var(--g-tombol)" } as const;
const kartu = "rounded-[22px] border border-sand bg-putih-hangat p-5 lg:p-6";

/** Pengaturan minimal Fase 2: rekening, kontak, ongkir (tab lain dikerjakan kelompok G). */
export function FormPengaturan({ p, regions, tarif, tabLain = [] }: { p: PengaturanTransaksi; regions: Region[]; tarif: Tarif[]; tabLain?: { id: string; label: string; isi: React.ReactNode }[] }) {
  const toast = useToast();
  const [tab, setTab] = useState<string>("pembayaran");
  const [proses, mulai] = useTransition();
  const simpan = (f: () => Promise<{ ok: boolean; error?: string }>) => mulai(async () => { const h = await f(); toast(h.ok ? "Tersimpan" : (h.error ?? "Gagal menyimpan"), !h.ok); });

  const [rek, setRek] = useState<Rekening[]>(p.rekening_list);
  const ubahRek = (i: number, k: keyof Rekening, v: string) => setRek((l) => l.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const geser = (i: number, d: number) => setRek((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });

  const [k, setK] = useState({ wa: p.wa, pesan_wa_default: p.pesan_wa_default, instagram: p.instagram ?? "", tiktok: p.tiktok ?? "" });

  const [mode, setMode] = useState(p.ongkir_mode);
  const awalProv = Object.fromEntries(tarif.filter((t) => t.jenis === "provinsi").map((t) => [t.kunci, String(t.tarif_per_kg)]));
  const awalKel = Object.fromEntries(tarif.filter((t) => t.jenis === "kelompok").map((t) => [t.kunci, String(t.tarif_per_kg)]));
  const [prov, setProv] = useState<Record<string, string>>(awalProv);
  const [kel, setKel] = useState<Record<string, string>>({ jawa: "", luar_jawa: "", ...awalKel });
  const [isi, setIsi] = useState("");
  const angka = (v: string) => v.replace(/\D/g, "");
  const isiSemua = (pulau: "jawa" | "luar_jawa") => { if (!isi) return; setProv((s) => ({ ...s, ...Object.fromEntries(regions.filter((r) => r.pulau === pulau).map((r) => [r.provinsi, isi])) })); };
  const simpanOngkir = () => {
    const daftar: Tarif[] = [
      ...Object.entries(prov).filter(([, v]) => v !== "").map(([kunci, v]) => ({ jenis: "provinsi" as const, kunci, tarif_per_kg: Number(v) })),
      ...Object.entries(kel).filter(([, v]) => v !== "").map(([kunci, v]) => ({ jenis: "kelompok" as const, kunci, tarif_per_kg: Number(v) })),
    ];
    simpan(() => simpanOngkirAksi({ mode, tarif: daftar }));
  };

  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="font-display text-[36px] font-semibold leading-none">Pengaturan</h1>
      <nav aria-label="Tab pengaturan" className="noscroll mt-6 flex gap-6 overflow-x-auto border-b border-sand">
        {[...TAB, ...tabLain.map((t) => [t.id, t.label] as const)].map(([id, l]) => (
          <button key={id} type="button" onClick={() => setTab(id)} aria-pressed={tab === id} className={`-mb-px shrink-0 border-b-2 pb-3 pt-2 text-[15px] ${tab === id ? "border-mocha-900 font-medium" : "border-transparent text-mocha-700"}`}>{l}</button>
        ))}
      </nav>

      {tabLain.find((t) => t.id === tab)?.isi}

      {tab === "pembayaran" && (
        <section className={`${kartu} mt-6`}>
          <h2 className="font-display text-2xl font-semibold">Rekening toko</h2>
          <p className="mt-1 text-[15px] text-mocha-700">Pembeli memilih rekening tujuan saat upload bukti. Urutan di sini = urutan tampil.</p>
          <ul className="mt-4 flex flex-col gap-4">
            {rek.length === 0 && <li className="text-[15px] text-mocha-700">Belum ada rekening. Tambah satu supaya pembeli bisa transfer.</li>}
            {rek.map((r, i) => (
              <li key={i} className="rounded-[18px] border border-sand p-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="flex flex-col gap-1.5 text-sm font-medium">Bank<input className={inputAdmin} value={r.bank} onChange={(e) => ubahRek(i, "bank", e.target.value)} placeholder="BCA" /></label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium">No. rekening<input className={inputAdmin} value={r.no} inputMode="numeric" onChange={(e) => ubahRek(i, "no", e.target.value)} /></label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium">Atas nama<input className={inputAdmin} value={r.atas_nama} onChange={(e) => ubahRek(i, "atas_nama", e.target.value)} /></label>
                </div>
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => geser(i, -1)} disabled={i === 0} aria-label="Naikkan" className="flex h-9 w-9 items-center justify-center rounded-full border border-sand disabled:opacity-40"><ArrowUp size={15} aria-hidden /></button>
                  <button type="button" onClick={() => geser(i, 1)} disabled={i === rek.length - 1} aria-label="Turunkan" className="flex h-9 w-9 items-center justify-center rounded-full border border-sand disabled:opacity-40"><ArrowDown size={15} aria-hidden /></button>
                  <button type="button" onClick={() => setRek((l) => l.filter((_, j) => j !== i))} aria-label="Hapus rekening" className="flex h-9 w-9 items-center justify-center rounded-full border border-bata text-bata"><Trash2 size={15} aria-hidden /></button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => setRek((l) => [...l, { bank: "", no: "", atas_nama: "" }])} className={tombolOutline}><Plus size={16} aria-hidden /> Tambah rekening</button>
            <button type="button" disabled={proses} onClick={() => simpan(() => simpanRekeningAksi(rek))} className={tombolUtama} style={bg}>Simpan</button>
          </div>
        </section>
      )}

      {tab === "kontak" && (
        <section className={`${kartu} mt-6 flex flex-col gap-4`}>
          <h2 className="font-display text-2xl font-semibold">Kontak</h2>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Nomor WA toko<input className={inputAdmin} value={k.wa} inputMode="tel" onChange={(e) => setK({ ...k, wa: e.target.value })} /><span className="text-[13px] font-normal text-mocha-700">Tulis 08… atau 62…, disimpan sebagai 62…</span></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Pesan pembuka WA<textarea rows={2} className="rounded-[18px] border border-sand bg-putih-hangat px-4 py-3 text-[15px]" value={k.pesan_wa_default} onChange={(e) => setK({ ...k, pesan_wa_default: e.target.value })} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Link Instagram (opsional)<input className={inputAdmin} value={k.instagram} onChange={(e) => setK({ ...k, instagram: e.target.value })} placeholder="https://instagram.com/…" /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Link TikTok (opsional)<input className={inputAdmin} value={k.tiktok} onChange={(e) => setK({ ...k, tiktok: e.target.value })} /></label>
          <div><button type="button" disabled={proses} onClick={() => simpan(() => simpanKontakAksi(k))} className={tombolUtama} style={bg}>Simpan</button></div>
        </section>
      )}

      {tab === "ongkir" && (
        <section className={`${kartu} mt-6 flex flex-col gap-5`}>
          <div>
            <h2 className="font-display text-2xl font-semibold">Ongkir</h2>
            <p className="mt-1 text-[15px] text-mocha-700">Ongkir = berat dibulatkan ke atas (minimal 1 kg) × tarif per kg, sudah termasuk packing. Berlaku untuk transaksi baru. Wilayah tanpa tarif tidak bisa dipesan dan pembeli diminta tanya via WA.</p>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Mode tarif</legend>
            <div className="flex flex-wrap gap-2">
              {([["kelompok", "Jawa / Luar Jawa"], ["provinsi", "Per provinsi"]] as const).map(([v, l]) => (
                <button key={v} type="button" aria-pressed={mode === v} onClick={() => setMode(v)} className={`tombol-tekan h-11 rounded-pil border px-5 text-[15px] ${mode === v ? "border-mocha-900 font-medium text-krem" : "border-sand bg-putih-hangat"}`} style={mode === v ? bg : undefined}>{l}</button>
              ))}
            </div>
            <p className="mt-2 text-[13px] text-mocha-700">Pratinjau pembeli: {mode === "kelompok" ? "pembeli memilih provinsi, ongkirnya mengikuti tarif Jawa atau Luar Jawa." : "tiap provinsi punya tarif sendiri."}</p>
          </fieldset>

          {mode === "kelompok" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {([["jawa", "Pulau Jawa"], ["luar_jawa", "Luar Pulau Jawa"]] as const).map(([id, l]) => (
                <label key={id} className="flex flex-col gap-1.5 text-sm font-medium">{l} (Rp per kg)
                  <input className={inputAdmin} inputMode="numeric" value={kel[id] ?? ""} onChange={(e) => setKel({ ...kel, [id]: angka(e.target.value) })} placeholder="mis. 30000" />
                  {kel[id] && <span className="tabular text-[13px] font-normal text-mocha-700">{formatRupiah(Number(kel[id]))}/kg</span>}
                </label>
              ))}
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-end gap-2">
                <label className="flex flex-col gap-1.5 text-sm font-medium">Isi sekaligus (Rp per kg)<input className={`${inputAdmin} w-40`} inputMode="numeric" value={isi} onChange={(e) => setIsi(angka(e.target.value))} /></label>
                <button type="button" onClick={() => isiSemua("jawa")} className={tombolOutline}>Isi semua Jawa</button>
                <button type="button" onClick={() => isiSemua("luar_jawa")} className={tombolOutline}>Isi semua Luar Jawa</button>
              </div>
              <ul className="mt-4 grid gap-x-4 gap-y-3 sm:grid-cols-2">
                {regions.map((r) => (
                  <li key={r.provinsi}><label className="flex items-center justify-between gap-3 text-[15px]">{r.provinsi}
                    <input aria-label={`Tarif ${r.provinsi}`} className={`${inputAdmin} w-32`} inputMode="numeric" value={prov[r.provinsi] ?? ""} onChange={(e) => setProv({ ...prov, [r.provinsi]: angka(e.target.value) })} /></label></li>
                ))}
              </ul>
            </div>
          )}
          <div><button type="button" disabled={proses} onClick={simpanOngkir} className={tombolUtama} style={bg}>Simpan</button></div>
        </section>
      )}
    </div>
  );
}
