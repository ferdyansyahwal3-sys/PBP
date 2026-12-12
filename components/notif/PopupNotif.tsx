"use client";
import { BellRing, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cekNotifAksi } from "@/app/notif-aksi";
import { bolehTawarkan } from "@/lib/panduan-pasang";
import type { JenisLangganan } from "@/lib/repo/notif";
import { TombolNotifHP } from "./TombolNotifHP";

const HALAMAN_SIBUK = /^\/(masuk|daftar|order|booking|pesanan|tagihan|ongkir)(\/|$)/;

async function perluDitawari(jenis: JenisLangganan): Promise<boolean> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return false; // iPhone: baru ada setelah dipasang
  if (Notification.permission === "denied") return false;
  const sub = await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
  return !(sub && (await cekNotifAksi(jenis, sub.endpoint)));
}

/** Ajakan menyalakan notifikasi HP, paling sering seminggu sekali per perangkat, dan tidak menumpuk di atas popup lain. */
export function PopupNotif({ jenis, kunci }: { jenis: JenisLangganan; kunci: string }) {
  const path = usePathname();
  const [tampil, setTampil] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const boleh = !HALAMAN_SIBUK.test(path);

  useEffect(() => {
    if (!boleh) return;
    const k = `pbp_notif_${jenis}_dilihat`;
    let batal = false, t: ReturnType<typeof setTimeout>;
    const coba = async () => {
      if (document.querySelector("dialog[open]")) { t = setTimeout(coba, 1500); return; } // tunggu popup lain ditutup
      let dilihat: string | null = null;
      try { dilihat = localStorage.getItem(k); } catch { return; }
      if (!bolehTawarkan(dilihat, null, Date.now()) || !(await perluDitawari(jenis).catch(() => false)) || batal) return;
      try { localStorage.setItem(k, String(Date.now())); } catch { /* penyimpanan diblokir */ }
      setTampil(true);
    };
    t = setTimeout(coba, 3000);
    return () => { batal = true; clearTimeout(t); };
  }, [boleh, jenis]);
  useEffect(() => { if (tampil && ref.current && !ref.current.open) ref.current.showModal(); }, [tampil]);

  if (!tampil) return null;
  return (
    <dialog ref={ref} aria-labelledby="judul-notif" onClose={() => setTampil(false)} onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="anim-skala m-auto w-[calc(100%-24px)] max-w-[420px] rounded-[28px] bg-krem p-0 text-mocha-900 backdrop:bg-[rgba(40,26,10,.5)]">
      <div className="p-5 lg:p-7">
        <div className="flex items-start gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-[14px] bg-linen"><BellRing size={26} strokeWidth={1.6} aria-hidden /></span>
          <div className="flex-1">
            <h2 id="judul-notif" className="font-display text-[26px] font-semibold leading-none">Nyalakan notifikasi</h2>
            <p className="mt-2 text-[14px] leading-[1.5] text-mocha-700">{jenis === "admin" ? "Dapat kabar di perangkat ini saat ada pesanan baru atau bukti bayar masuk." : "Dapat kabar di HP saat ada ular baru."}</p>
          </div>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Tutup" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sand bg-putih-hangat"><X size={18} aria-hidden /></button>
        </div>
        <div className="mt-5"><TombolNotifHP jenis={jenis} kunci={kunci} /></div>
        <button type="button" onClick={() => ref.current?.close()} className="tombol-tekan mt-4 w-full rounded-pil border border-sand bg-putih-hangat px-6 py-3 text-[15px]">Tutup</button>
      </div>
    </dialog>
  );
}
