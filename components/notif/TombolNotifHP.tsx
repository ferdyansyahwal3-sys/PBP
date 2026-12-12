"use client";
import { Bell, BellOff } from "lucide-react";
import { useEffect, useState } from "react";
import { cekNotifAksi, hapusNotifAksi, simpanNotifAksi } from "@/app/notif-aksi";
import type { JenisLangganan } from "@/lib/repo/notif";

type Keadaan = "memuat" | "mati" | "nyala" | "pasang-dulu" | "tidak-bisa" | "ditolak";

const keBytes = (b64: string) => {
  const s = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

/** Nyalakan/matikan notifikasi di PERANGKAT INI. iPhone: hanya bila web dibuka dari layar utama. */
export function TombolNotifHP({ jenis, kunci }: { jenis: JenisLangganan; kunci: string }) {
  const [k, setK] = useState<Keadaan>("memuat");
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    let batal = false;
    (async (): Promise<Keadaan> => {
      const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return iphone ? "pasang-dulu" : "tidak-bisa";
      if (Notification.permission === "denied") return "ditolak";
      const sub = await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
      return sub && (await cekNotifAksi(jenis, sub.endpoint)) ? "nyala" : "mati";
    })().catch((): Keadaan => "mati").then((h) => { if (!batal) setK(h); });
    return () => { batal = true; };
  }, [jenis]);

  async function ubah() {
    setProses(true);
    setGalat("");
    try {
      if (k === "nyala") {
        const sub = await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
        if (sub) await hapusNotifAksi(jenis, sub.endpoint);
        setK("mati");
        return;
      }
      if ((await Notification.requestPermission()) !== "granted") { setK(Notification.permission === "denied" ? "ditolak" : "mati"); return; }
      await navigator.serviceWorker.register("/sw.js");
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keBytes(kunci) }));
      const j = sub.toJSON();
      const h = await simpanNotifAksi(jenis, { endpoint: sub.endpoint, p256dh: j.keys?.p256dh, auth: j.keys?.auth });
      if (!h.ok) throw new Error("ditolak server");
      setK("nyala");
    } catch {
      setGalat("Belum berhasil. Coba lagi, atau buka lewat Chrome/Safari.");
    } finally {
      setProses(false);
    }
  }

  const catatan =
    k === "pasang-dulu" ? "Di iPhone: ketuk tombol Bagikan di Safari, pilih “Tambahkan ke Layar Utama”, lalu buka PBP dari ikon itu."
    : k === "tidak-bisa" ? "Browser ini belum mendukung notifikasi."
    : k === "ditolak" ? "Notifikasi diblokir. Izinkan dulu lewat pengaturan browser atau HP untuk situs ini."
    : galat;

  return (
    <div className="flex flex-col items-start gap-2">
      {(k === "mati" || k === "nyala" || k === "memuat") && (
        <button type="button" onClick={ubah} disabled={proses || k === "memuat"} aria-pressed={k === "nyala"} className="tombol-tekan inline-flex min-h-11 items-center gap-2 rounded-pil border border-mocha-900 px-5 py-2.5 text-[15px] font-medium disabled:opacity-60">
          {k === "nyala" ? <BellOff size={18} strokeWidth={1.6} aria-hidden /> : <Bell size={18} strokeWidth={1.6} aria-hidden />}
          {proses ? "Sebentar…" : k === "nyala" ? "Matikan di HP ini" : "Nyalakan notifikasi HP"}
        </button>
      )}
      {k === "nyala" && <p className="text-[13px] text-mocha-700">Notifikasi aktif di perangkat ini.</p>}
      {catatan && <p className="text-[13px] leading-[1.55] text-mocha-700" role="status">{catatan}</p>}
    </div>
  );
}
