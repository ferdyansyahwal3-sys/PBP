import { ChartColumn, UserRound, ExternalLink, FileText, LayoutDashboard, ReceiptText, Settings, TicketPercent, Wallet, Worm, type LucideIcon } from "lucide-react";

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
  /** sub-menu sidebar laptop, terbuka saat menunya aktif; item pertama atau `bawaan` = tampilan tanpa ?tab */
  sub?: { href: string; label: string; bawaan?: boolean }[];
}

const tab = (dasar: string, daftar: [string, string][], bawaan: string) => daftar.map(([id, label]) => ({ href: `${dasar}?tab=${id}`, label, bawaan: id === bawaan }));

export const MENU_ADMIN: ItemMenuAdmin[] = [
  { href: "/admin", label: "Dashboard", ikon: LayoutDashboard, utamaHP: true },
  { href: "/admin/ular", label: "Ular", ikon: Worm, utamaHP: true, sub: [{ href: "/admin/ular", label: "Semua ular", bawaan: true }, { href: "/admin/ular/baru", label: "Tambah ular" }] },
  { href: "/admin/transaksi", label: "Transaksi", ikon: ReceiptText, utamaHP: true, sub: tab("/admin/transaksi", [["semua", "Semua"], ["pembelian", "Pembelian"], ["menunggu", "Menunggu konfirmasi"], ["po", "PO"], ["booking", "Booking"]], "menunggu") },
  { href: "/admin/keuangan", label: "Keuangan", ikon: Wallet, utamaHP: true, sub: tab("/admin/keuangan", [["ringkasan", "Ringkasan"], ["arus", "Arus kas"], ["laba", "Laba rugi"], ["pengeluaran", "Pengeluaran"], ["titipan", "Titipan & piutang"]], "ringkasan") },
  { href: "/admin/diskon", label: "Diskon", ikon: TicketPercent },
  { href: "/admin/akun", label: "Akun", ikon: UserRound },
  { href: "/admin/laporan", label: "Laporan", ikon: ChartColumn },
  { href: "/admin/konten", label: "Konten", ikon: FileText, sub: tab("/admin/konten", [["beranda", "Beranda"], ["perawatan", "Perawatan"], ["faq", "FAQ"], ["testimoni", "Testimoni"], ["gen", "Data gen"]], "beranda") },
  { href: "/admin/pengaturan", label: "Pengaturan", ikon: Settings },
];

export const LINK_LUAR = { toko: { href: "/", label: "Lihat toko", ikon: ExternalLink } };
