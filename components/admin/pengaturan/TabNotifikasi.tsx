import { TombolNotifHP } from "@/components/notif/TombolNotifHP";

/** Notifikasi HP untuk admin: diaktifkan per perangkat. */
export function TabNotifikasi({ kunci }: { kunci: string | null }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[15px] leading-[1.6] text-mocha-700">
        Dapat notifikasi di HP saat ada pesanan baru atau bukti bayar masuk. Nyalakan di tiap HP atau laptop yang mau menerima. Email admin tetap dikirim seperti biasa.
      </p>
      {kunci ? <TombolNotifHP jenis="admin" kunci={kunci} /> : <p className="text-[14px] text-bata">Belum bisa dipakai: kunci VAPID belum diisi di Vercel.</p>}
    </div>
  );
}
