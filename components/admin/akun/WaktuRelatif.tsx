import { formatWaktu } from "@/lib/format";

/** "3 hari lalu" + tanggal lengkap di title. `sekarang` dikirim dari halaman supaya komponen tetap murni. */
export function WaktuRelatif({ iso, sekarang }: { iso: string; sekarang: number }) {
  const menit = Math.max(0, Math.round((sekarang - Date.parse(iso)) / 60000));
  const t = menit < 1 ? "baru saja" : menit < 60 ? `${menit} menit lalu` : menit < 1440 ? `${Math.floor(menit / 60)} jam lalu` : menit < 43200 ? `${Math.floor(menit / 1440)} hari lalu` : formatWaktu(iso).replace(/, .*/, "");
  return <time dateTime={iso} title={formatWaktu(iso)}>{t}</time>;
}
