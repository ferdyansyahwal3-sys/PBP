"use client";
import { useEffect, useSyncExternalStore } from "react";
import "./layar-masuk.css";

/**
 * Layar memuat berlogo, hanya untuk alur masuk setelah login berhasil (bukan pindah menu).
 * Terpasang di layout admin supaya bertahan dari /admin/masuk sampai dashboard; hilang saat <SiapAdmin/> terpasang,
 * tetapi tidak sebelum animasi logo selesai (huruf P, B, P satu per satu, lalu ular).
 */
const BATAS_MS = 10_000; // jaring pengaman: kalau dashboard gagal dimuat, layar tidak menutupi selamanya
const ANIMASI_MS = 1600; // samakan dengan jadwal di layar-masuk.css
// Bentuk dalam koordinat logo-pbp.png (256x86). P kiri = P kanan digeser.
const HURUF_P = "M147 76L170 31H208C218 31 221 35 218 42C214 54 205 62 190 62H173L166 76ZM183 41H199C202 41 202 43 201 45C199 49 196 50 192 50H179Z";
const HURUF_B = "M83 76L106 31H144C154 31 157 35 154 42C152 47 148 51 143 53C148 55 149 59 146 64C142 72 134 76 122 76ZM119 41H135C138 41 138 43 137 45C136 47 133 48 130 48H116ZM111 58H127C130 58 130 60 129 62C128 64 125 65 122 65H108Z";
let aktif = false;
let mulai = 0;
const pendengar = new Set<() => void>();

function setel(v: boolean) {
  aktif = v;
  pendengar.forEach((f) => f());
}
function langganan(f: () => void) {
  pendengar.add(f);
  return () => void pendengar.delete(f);
}

export function mulaiLayarMasuk() {
  mulai = performance.now();
  setel(true);
}

/** Taruh di halaman tujuan (bukan di loading.tsx): terpasang = isi halaman sudah siap. */
export function SiapAdmin() {
  useEffect(() => {
    if (!aktif) return;
    const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setel(false), diam ? 0 : Math.max(0, mulai + ANIMASI_MS - performance.now()));
    return () => clearTimeout(t);
  }, []);
  return null;
}

export function LayarMasuk() {
  const tampil = useSyncExternalStore(langganan, () => aktif, () => false);
  useEffect(() => {
    if (!tampil) return;
    const t = setTimeout(() => setel(false), BATAS_MS);
    return () => clearTimeout(t);
  }, [tampil]);
  return (
    <div className="lm" data-tampil={tampil} role="status">
      <div className="lm-logo" aria-hidden="true">
        {/* Huruf utuh (digambar mengikuti logo) muncul satu per satu, lalu disapu oleh logo asli beserta ularnya. */}
        <svg viewBox="0 0 256 86" className="lm-huruf" fill="#fff" fillOpacity={0.92} fillRule="evenodd">
          <path d={HURUF_P} transform="translate(-127 0)" />
          <path d={HURUF_B} />
          <path d={HURUF_P} />
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element -- berkas kecil, harus sudah termuat sebelum animasi */}
        <img src="/brand/logo-pbp.png" alt="" width={256} height={86} className="lm-utuh" />
      </div>
      <i className="lm-garis" aria-hidden="true" />
      {tampil && <p>Menyiapkan dashboard…</p>}
    </div>
  );
}
