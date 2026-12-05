"use client";
import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Salin } from "@/components/transaksi/Salin";
import { linkWA } from "@/lib/format";
import { FormAkun } from "./FormAkun";

/** T4: popup buat akun setelah bayar. Tanpa tombol tutup; Esc dan klik latar tidak menutup. */
export function DialogWajib({ kode, nama, email, google, wa }: { kode: string; nama: string; email: string; google: boolean; wa: string }) {
  const path = usePathname();
  const sembunyi = path === "/akun/google-tiruan"; // langkah Google berlangsung di halaman itu
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, [sembunyi]);
  if (sembunyi) return null;
  return (
    <dialog
      ref={ref}
      data-wajib
      aria-labelledby="judul-wajib"
      onCancel={(e) => e.preventDefault()}
      onClose={() => setTimeout(() => { const d = ref.current; if (d?.isConnected && !d.open) d.showModal(); })}
      className="anim-skala m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[460px] overflow-y-auto overscroll-contain rounded-[28px] bg-krem p-5 text-mocha-900 backdrop:bg-[rgba(40,26,10,.66)] lg:p-7"
    >
      <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700">Satu langkah lagi</p>
      <h2 id="judul-wajib" className="mt-2 font-display text-[32px] font-semibold leading-none">Buat akun untuk pesananmu</h2>
      <p className="mt-3 text-[15px] leading-[1.6] text-mocha-700">Bukti bayar sudah kami terima. Dengan akun, pesanan dan alamatmu tersimpan, dan order berikutnya terisi otomatis.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-[18px] bg-linen px-4 py-3">
        <span className="text-[13px]">Kode pesanan <b className="tabular tracking-wide">{kode}</b></span>
        <Salin teks={kode} label="Salin" />
      </div>
      <div className="mt-5">
        <FormAkun modeAwal="daftar" google={google} lanjut={`/pesanan/${kode}`} awal={{ nama, email }} />
      </div>
      <a href={linkWA(wa, `Halo Presiden Ball Phyton, saya sudah bayar pesanan ${kode} tapi kesulitan membuat akun.`)} target="_blank" rel="noreferrer" className="mt-5 flex items-center justify-center gap-2 text-[13px] text-mocha-700 underline underline-offset-4">
        <MessageCircle size={16} strokeWidth={1.6} aria-hidden /> Kesulitan membuat akun? Chat admin
      </a>
    </dialog>
  );
}
