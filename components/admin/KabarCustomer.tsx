"use client";
import { Megaphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { kabariAksi, lanjutkanKabarAksi } from "@/app/admin/(panel)/ular/aksi-kabar";
import type { RingkasKabar } from "@/lib/kabar";
import { useToast } from "./Toast";

/** Kartu di halaman Ular: kirim kabar ular baru ke customer. Tidak tampil bila tidak ada yang perlu dikirim. */
export function KabarCustomer({ r }: { r: RingkasKabar }) {
  const router = useRouter();
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [buka, setBuka] = useState(false);
  const [lepas, setLepas] = useState<string[]>([]);
  const dipilih = r.belum.filter((u) => !lepas.includes(u.id));

  if (!r.belum.length && !r.antre) return null;

  const kirim = () => mulai(async () => {
    try {
      const h = await kabariAksi(dipilih.map((u) => u.id));
      toast(h.ular ? `Kabar dibuat: ${h.email} email, ${h.push} notifikasi HP` : "Ular itu sudah dikabarkan", !h.ular);
      setBuka(false);
      router.refresh();
    } catch { toast("Gagal mengirim kabar", true); }
  });
  const lanjutkan = () => mulai(async () => {
    try {
      const n = await lanjutkanKabarAksi();
      toast(n ? `${n} email terkirim` : "Jatah email hari ini habis atau email belum diatur", !n);
      router.refresh();
    } catch { toast("Gagal mengirim", true); }
  });

  return (
    <div className="d-kaca mt-4 !rounded-[20px] p-4 lg:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <Megaphone size={20} strokeWidth={1.6} aria-hidden />
        <p className="min-w-0 flex-1 text-[15px]">
          {r.belum.length ? <><b>{r.belum.length} ular</b> belum dikabarkan ke customer.</> : <><b>{r.antre} email</b> kabar masih antre.</>}
        </p>
        {r.belum.length ? (
          <button type="button" onClick={() => setBuka((v) => !v)} aria-expanded={buka} className="d-tombolEmas tombol-tekan inline-flex h-11 items-center rounded-pil px-5 text-[14px] font-medium">Kabari customer</button>
        ) : (
          <button type="button" onClick={lanjutkan} disabled={proses} className="d-tombolSub tombol-tekan inline-flex h-11 items-center rounded-pil px-5 text-[14px] font-medium disabled:opacity-60">{proses ? "Mengirim…" : "Kirim sekarang"}</button>
        )}
      </div>
      {buka && r.belum.length > 0 && (
        <div className="mt-4">
          <ul className="flex max-h-[260px] flex-col overflow-y-auto">
            {r.belum.map((u) => (
              <li key={u.id}>
                <label className="flex min-h-11 items-center gap-3 text-[15px]">
                  <input type="checkbox" className="size-5 shrink-0" checked={!lepas.includes(u.id)} onChange={(e) => setLepas((l) => (e.target.checked ? l.filter((x) => x !== u.id) : [...l, u.id]))} />
                  <span className="min-w-0 truncate">{u.nama}{u.morph !== u.nama ? ` · ${u.morph}` : ""}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] opacity-80">
            Akan dikirim ke {r.penerimaEmail} email dan {r.perangkat} HP. Email dicicil sesuai jatah harian; sisanya terkirim otomatis besok pagi.
          </p>
          <button type="button" onClick={kirim} disabled={proses || !dipilih.length} className="d-tombolEmas tombol-tekan mt-3 inline-flex h-11 items-center rounded-pil px-6 text-[15px] font-medium disabled:opacity-60">
            {proses ? "Mengirim…" : `Kirim ${dipilih.length} ular`}
          </button>
        </div>
      )}
    </div>
  );
}
