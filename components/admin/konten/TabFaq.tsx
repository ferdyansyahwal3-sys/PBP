"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { simpanFaqAksi } from "@/app/admin/(panel)/konten/aksi";
import type { Faq } from "@/lib/repo/konten";
import { BarSimpan, geser, Isian, kartu, tombolSub, Urutan, useBelumSimpan, useSimpan } from "./bersama";

const rapikan = ({ id, pertanyaan, jawaban, kategori, tampil_beranda }: Faq) => ({ id, pertanyaan, jawaban, kategori: kategori ?? "", tampil_beranda });

export function TabFaq({ awal }: { awal: Faq[] }) {
  const [faq, setFaq] = useState(() => awal.map(rapikan));
  const { proses, simpan } = useSimpan();
  const kotor = useBelumSimpan(awal.map(rapikan), faq);
  const ubah = (id: string, isi: Partial<ReturnType<typeof rapikan>>) => setFaq((l) => l.map((f) => (f.id === id ? { ...f, ...isi } : f)));
  const diBeranda = faq.filter((f) => f.tampil_beranda).length;
  const kategori = [...new Set(["Garansi", "Pengiriman", "Pembayaran", "Booking", "PO", "Refund", ...faq.map((f) => f.kategori).filter(Boolean)])];
  return (
    <>
      <p className="mb-3 text-[14px] text-mocha-700">{diBeranda} ditandai tampil di Beranda{diBeranda > 4 ? " (hanya 4 teratas yang tampil)" : ""}.</p>
      <datalist id="kategori-faq">{kategori.map((k) => <option key={k} value={k} />)}</datalist>
      <ul className="flex flex-col gap-4">
        {faq.map((f, i) => (
          <li key={f.id} className={`${kartu} flex flex-col gap-3`}>
            <Isian label="Pertanyaan" nilai={f.pertanyaan} onUbah={(v) => ubah(f.id, { pertanyaan: v })} maks={200} />
            <Isian label="Jawaban" nilai={f.jawaban} onUbah={(v) => ubah(f.id, { jawaban: v })} baris={3} maks={2000} />
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1.5 text-sm font-medium">Kategori<input list="kategori-faq" className="h-[46px] w-[200px] rounded-pil border border-sand bg-putih-hangat px-4 text-[15px] font-normal" maxLength={40} value={f.kategori} onChange={(e) => ubah(f.id, { kategori: e.target.value })} /></label>
              <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={f.tampil_beranda} onChange={(e) => ubah(f.id, { tampil_beranda: e.target.checked })} /> Tampil di Beranda</label>
              <span className="ml-auto"><Urutan i={i} n={faq.length} apa={`pertanyaan ${i + 1}`} onGeser={(d) => setFaq((l) => geser(l, i, d))} onHapus={() => setFaq((l) => l.filter((x) => x.id !== f.id))} /></span>
            </div>
          </li>
        ))}
      </ul>
      <BarSimpan kotor={kotor} proses={proses} onSimpan={() => simpan(() => simpanFaqAksi(faq))}>
        <button type="button" className={tombolSub} onClick={() => setFaq((l) => [...l, { id: crypto.randomUUID(), pertanyaan: "", jawaban: "", kategori: "", tampil_beranda: false }])}><Plus size={16} aria-hidden /> Tambah pertanyaan</button>
      </BarSimpan>
    </>
  );
}
