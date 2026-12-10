"use client";
import Image from "next/image";
import { useEffect, useSyncExternalStore } from "react";
import "./layar-masuk.css";

/**
 * Layar memuat berlogo, hanya untuk alur masuk setelah login berhasil (bukan pindah menu).
 * Terpasang di layout admin supaya bertahan dari /admin/masuk sampai dashboard; hilang saat <SiapAdmin/> terpasang.
 */
const BATAS_MS = 10_000; // jaring pengaman: kalau dashboard gagal dimuat, layar tidak menutupi selamanya
let aktif = false;
const pendengar = new Set<() => void>();

function setel(v: boolean) {
  aktif = v;
  pendengar.forEach((f) => f());
}
function langganan(f: () => void) {
  pendengar.add(f);
  return () => void pendengar.delete(f);
}

export const mulaiLayarMasuk = () => setel(true);

/** Taruh di halaman tujuan (bukan di loading.tsx): terpasang = isi halaman sudah siap. */
export function SiapAdmin() {
  useEffect(() => setel(false), []);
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
      <Image src="/brand/logo-pbp.webp" alt="" width={256} height={86} loading="eager" className="lm-logo" />
      <i className="lm-garis" aria-hidden="true" />
      {tampil && <p>Menyiapkan dashboard…</p>}
    </div>
  );
}
