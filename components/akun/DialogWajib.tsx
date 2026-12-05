"use client";
import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Hiasan } from "@/components/Hiasan";
import { linkWA } from "@/lib/format";
import { FormAkun } from "./FormAkun";

/** T4: popup buat akun setelah bayar. Tanpa tombol tutup; Esc dan klik latar tidak menutup. */
export function DialogWajib({ kode, nama, email, google, wa }: { kode: string; nama: string; email: string; google: boolean; wa: string }) {
  const path = usePathname();
  const sembunyi = path === "/akun/google-tiruan"; // langkah Google berlangsung di halaman itu
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) { d.showModal(); d.focus(); } // fokus ke popup, bukan ke tombol pertama
  }, [sembunyi]);
  if (sembunyi) return null;
  return (
    <dialog
      ref={ref}
      data-wajib
      aria-labelledby="judul-wajib"
      onCancel={(e) => e.preventDefault()}
      onClose={() => setTimeout(() => { const d = ref.current; if (d?.isConnected && !d.open) d.showModal(); })}
      tabIndex={-1}
      className="anim-skala m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[460px] overflow-y-auto overscroll-contain [scrollbar-width:none] rounded-[28px] bg-krem p-0 text-mocha-900 outline-none backdrop:bg-[rgba(40,26,10,.66)]"
    >
      {/* aksen daun + ular di tepi popup; wadah isolate supaya hiasan ada di belakang isian */}
      <div className="relative isolate overflow-hidden p-5 pb-20 lg:p-7 lg:pb-28">
        <Hiasan jenis="daun" sisi="kanan" className="-right-8 -top-2 h-[170px] w-[118px] !opacity-20" />
        <Hiasan jenis="lepas" className="-left-5 top-[190px] h-[40px] w-[70px] rotate-[22deg] !opacity-20" />
        <Hiasan jenis="daun" sisi="kiri" className="-left-10 bottom-1 h-[150px] w-[104px] !opacity-20" />
        <Hiasan jenis="ular" className="bottom-3 right-3 h-[66px] w-[140px] !opacity-25" />
        <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700">Satu langkah lagi</p>
        <h2 id="judul-wajib" className="mt-2 max-w-[300px] font-display text-[32px] font-semibold leading-none">Buat akun untuk pesananmu</h2>
        <p className="mt-3 text-[15px] leading-[1.6] text-mocha-700">Bukti bayar sudah kami terima. Dengan akun, pesanan dan alamatmu tersimpan, dan order berikutnya terisi otomatis.</p>
        <div className="mt-4 border-t border-sand pt-4">
          <FormAkun mode="daftar" google={google} lanjut={`/pesanan/${kode}`} awal={{ nama, email }} />
        </div>
        <a href={linkWA(wa, `Halo Presiden Ball Phyton, saya sudah bayar pesanan ${kode} tapi kesulitan membuat akun.`)} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 text-[13px] text-mocha-700 underline underline-offset-4">
          <MessageCircle size={16} strokeWidth={1.6} aria-hidden /> Kesulitan membuat akun? Chat admin
        </a>
      </div>
    </dialog>
  );
}
