"use client";
import { Smartphone } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { COOKIE_PASANG } from "@/lib/akun-cookie";
import { bolehTawarkan } from "@/lib/panduan-pasang";
import { PanduanPasang } from "./PanduanPasang";

// toko dan admin dipasang sebagai dua ikon terpisah, jadi penandanya juga terpisah
const KUNCI = {
  toko: { dilihat: "pbp_pasang_dilihat", sudah: "pbp_pasang_sudah" },
  admin: { dilihat: "pbp_pasang_admin_dilihat", sudah: "pbp_pasang_admin_sudah" },
};
const HALAMAN_AKUN = /^\/(masuk|daftar)(\/|$)/;
// pengunjung tidak disela saat sedang mengurus pesanan (mis. membuka link tagihan)
const HALAMAN_TRANSAKSI = /^\/(order|booking|pesanan|tagihan|ongkir)(\/|$)/;
const baca = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const tulis = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* penyimpanan diblokir: akan muncul lagi di kunjungan berikutnya */ } };

/**
 * Panduan pasang muncul sendiri paling sering seminggu sekali per perangkat, plus sekali setelah akun jadi
 * (cookie penanda dipasang server). Berhenti setelah "Sudah dipasang"; tidak muncul bila dibuka dari layar utama.
 */
export function PopupPasang({ tawarkan = false, jenis = "toko" }: { tawarkan?: boolean; jenis?: "toko" | "admin" }) {
  const path = usePathname();
  const k = KUNCI[jenis];
  const [daftar, setDaftar] = useState(tawarkan);
  const [sebelum, setSebelum] = useState(tawarkan);
  const [rutin, setRutin] = useState(false);
  if (tawarkan !== sebelum) {
    setSebelum(tawarkan);
    if (tawarkan) setDaftar(true); // tetap terbuka walau penandanya kemudian dihapus
  }
  // di server selalu false, supaya hydration cocok
  const diBrowser = useSyncExternalStore(() => () => {}, () => !window.matchMedia("(display-mode: standalone)").matches && baca(k.sudah) !== "1", () => false);
  const bolehRutin = !HALAMAN_AKUN.test(path) && !HALAMAN_TRANSAKSI.test(path);
  const tampil = diBrowser && ((daftar && !HALAMAN_AKUN.test(path)) || (rutin && bolehRutin));

  // beri jeda sebentar supaya halamannya terlihat dulu
  useEffect(() => {
    if (!bolehRutin || !bolehTawarkan(baca(k.dilihat), baca(k.sudah), Date.now())) return;
    const t = setTimeout(() => setRutin(true), 1500);
    return () => clearTimeout(t);
  }, [bolehRutin, k]);
  // ditandai begitu tampil: hitungan seminggu tetap jalan walau tab ditutup tanpa menekan tombol
  useEffect(() => {
    if (!tampil) return;
    tulis(k.dilihat, String(Date.now()));
    document.cookie = `${COOKIE_PASANG}=; path=/; max-age=0`;
  }, [tampil, k]);
  const tutup = () => { setDaftar(false); setRutin(false); };
  return tampil ? <PanduanPasang admin={jenis === "admin"} onTutup={tutup} onSudah={() => { tulis(k.sudah, "1"); tutup(); }} /> : null;
}

/** Tombol untuk membuka panduan kapan saja (halaman Akun, Pengaturan admin, footer). */
export function TombolPasang({ admin = false, className = "tombol-tekan inline-flex items-center justify-center gap-2 rounded-pil border border-mocha-900 px-6 py-3 text-[15px] font-medium", ikon = true }: { admin?: boolean; className?: string; ikon?: boolean }) {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className={className}>
        {ikon && <Smartphone size={18} strokeWidth={1.6} aria-hidden />} Pasang di layar utama
      </button>
      {buka && <PanduanPasang admin={admin} onTutup={() => setBuka(false)} />}
    </>
  );
}
