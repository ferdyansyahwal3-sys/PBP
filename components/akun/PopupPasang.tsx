"use client";
import { Smartphone } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { COOKIE_PASANG } from "@/lib/akun-cookie";
import { PanduanPasang } from "./PanduanPasang";

const DILIHAT = "pbp_pasang_dilihat";
const HALAMAN_AKUN = /^\/(masuk|daftar)(\/|$)/;
// pengunjung baru tidak disela saat sedang mengurus pesanan (mis. membuka link tagihan)
const HALAMAN_TRANSAKSI = /^\/(order|booking|pesanan|tagihan|ongkir)(\/|$)/;
const sudahDilihat = () => { try { return localStorage.getItem(DILIHAT) === "1"; } catch { return false; } };

/**
 * Panduan pasang muncul sendiri di dua saat: sekali per perangkat ketika pertama membuka web,
 * dan sekali lagi setelah akun jadi (cookie penanda dipasang server). Tidak muncul bila sudah dibuka dari layar utama.
 */
export function PopupPasang({ tawarkan }: { tawarkan: boolean }) {
  const path = usePathname();
  const [daftar, setDaftar] = useState(tawarkan);
  const [sebelum, setSebelum] = useState(tawarkan);
  const [baru, setBaru] = useState(false);
  if (tawarkan !== sebelum) {
    setSebelum(tawarkan);
    if (tawarkan) setDaftar(true); // tetap terbuka walau penandanya kemudian dihapus
  }
  // di server selalu false, supaya hydration cocok
  const diBrowser = useSyncExternalStore(() => () => {}, () => !window.matchMedia("(display-mode: standalone)").matches, () => false);
  const bolehBaru = !HALAMAN_AKUN.test(path) && !HALAMAN_TRANSAKSI.test(path);
  const tampil = diBrowser && ((daftar && !HALAMAN_AKUN.test(path)) || (baru && bolehBaru));

  // pengunjung baru: beri jeda sebentar supaya halamannya terlihat dulu
  useEffect(() => {
    if (!bolehBaru || sudahDilihat()) return;
    const t = setTimeout(() => setBaru(true), 1500);
    return () => clearTimeout(t);
  }, [bolehBaru]);
  // ditandai begitu tampil: "sekali" tetap berlaku walau tab ditutup tanpa menekan tombol
  useEffect(() => {
    if (!tampil) return;
    try { localStorage.setItem(DILIHAT, "1"); } catch { /* penyimpanan diblokir: akan muncul lagi di kunjungan berikutnya */ }
    document.cookie = `${COOKIE_PASANG}=; path=/; max-age=0`;
  }, [tampil]);
  return tampil ? <PanduanPasang onTutup={() => { setDaftar(false); setBaru(false); }} /> : null;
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
