import { ChartColumn, ExternalLink, LayoutDashboard, ReceiptText, Settings, Wallet, Worm, type LucideIcon } from "lucide-react";

/**
 * DAFTAR MENU ADMIN. Setiap kelompok kerja cukup MENAMBAH satu baris di sini untuk halaman barunya
 * (sidebar desktop + bar bawah HP membacanya otomatis). Urutan = urutan tampil. `fase` hanya penanda.
 * Rencana PRD §4.1: Dashboard, Ular, Transaksi, Keuangan, Laporan, Konten, Pengaturan.
 */
export interface ItemMenuAdmin {
  href: string;
  label: string;
  ikon: LucideIcon;
  /** true = tampil di bar bawah HP; sisanya masuk "Lainnya" (dibuat oleh kelompok Dashboard) */
  utamaHP?: boolean;
}

export const MENU_ADMIN: ItemMenuAdmin[] = [
  { href: "/admin", label: "Dashboard", ikon: LayoutDashboard, utamaHP: true },
  { href: "/admin/ular", label: "Ular", ikon: Worm, utamaHP: true },
  { href: "/admin/transaksi", label: "Transaksi", ikon: ReceiptText, utamaHP: true },
  { href: "/admin/keuangan", label: "Keuangan", ikon: Wallet },
  { href: "/admin/laporan", label: "Laporan", ikon: ChartColumn },
  { href: "/admin/pengaturan", label: "Pengaturan", ikon: Settings },
];

export const LINK_LUAR = { toko: { href: "/", label: "Lihat toko", ikon: ExternalLink } };
