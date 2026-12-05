"use client";
import { Smartphone } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { COOKIE_PASANG } from "@/lib/akun-cookie";
import { PanduanPasang } from "./PanduanPasang";

/** Muncul sekali di Beranda setelah akun jadi (cookie penanda dipasang server). Tidak muncul bila sudah dibuka dari layar utama. */
export function PopupPasang({ tawarkan }: { tawarkan: boolean }) {
  const path = usePathname();
  const [pernah, setPernah] = useState(tawarkan);
  const [ditutup, setDitutup] = useState(false);
  if (tawarkan && !pernah) setPernah(true); // tetap terbuka walau penandanya sudah dihapus
  // di server selalu false, supaya hydration cocok
  const diBrowser = useSyncExternalStore(() => () => {}, () => !window.matchMedia("(display-mode: standalone)").matches, () => false);
  const tampil = pernah && !ditutup && diBrowser && path === "/";
  // dihapus begitu tampil: "sekali" tetap berlaku walau tab ditutup tanpa menekan tombol
  useEffect(() => { if (tampil) document.cookie = `${COOKIE_PASANG}=; path=/; max-age=0`; }, [tampil]);
  return tampil ? <PanduanPasang onTutup={() => setDitutup(true)} /> : null;
}

/** Tombol di halaman Akun untuk membuka panduan kapan saja. */
export function TombolPasang() {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className="tombol-tekan inline-flex items-center justify-center gap-2 rounded-pil border border-mocha-900 px-6 py-3 text-[15px] font-medium">
        <Smartphone size={18} strokeWidth={1.6} aria-hidden /> Pasang di layar utama
      </button>
      {buka && <PanduanPasang onTutup={() => setBuka(false)} />}
    </>
  );
}
