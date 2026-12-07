"use client";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { simpanBookingPOAksi } from "@/app/admin/(panel)/pengaturan/aksi-umum";
import { formatRupiah, titikRibuan } from "@/lib/format";
import { tombolUtama } from "@/components/transaksi/admin/Dialog";

const PILIHAN = [30, 40, 50, 60, 70, 80, 90];
const inp = "h-[46px] w-full rounded-pil border border-sand bg-putih-hangat px-4 text-[15px]";

/** Tab Booking & PO (PRD hal. 17). Berlaku untuk transaksi baru; transaksi yang sudah dibuat memakai angka saat dibuat. */
export function TabBookingPO({ awal }: { awal: { dp_opsi: number[]; po_dp_persen: number; biaya_makan_mingguan: number; booking_maks_hari: number } }) {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [opsi, setOpsi] = useState<number[]>(awal.dp_opsi);
  const [poAwal, setPoAwal] = useState(awal.po_dp_persen);
  const [makan, setMakan] = useState(String(awal.biaya_makan_mingguan));
  const [hari, setHari] = useState(String(awal.booking_maks_hari));
  const angka = (v: string) => v.replace(/\D/g, "");
  const ganti = (n: number) => setOpsi((o) => (o.includes(n) ? o.filter((x) => x !== n) : [...o, n].sort((a, b) => a - b)));
  const poSah = opsi.includes(poAwal) ? poAwal : (opsi[0] ?? 30);

  function simpan() {
    mulai(async () => {
      const h = await simpanBookingPOAksi({ dp_opsi: opsi, po_dp_persen: poSah, biaya_makan_mingguan: Number(makan || 0), booking_maks_hari: Number(hari || 0) });
      toast(h.ok ? "Tersimpan" : h.error, !h.ok);
    });
  }

  return (
    <section className="mt-6 flex flex-col gap-6 rounded-[22px] border border-sand bg-putih-hangat p-5 lg:p-6">
      <div>
        <h2 className="font-display text-2xl font-semibold">Booking & PO</h2>
        <p className="mt-1 text-[15px] text-mocha-700">Berlaku untuk transaksi baru. Transaksi yang sudah dibuat tetap memakai angka saat dibuat.</p>
      </div>

      <fieldset>
        <legend className="text-sm font-medium">Pilihan DP untuk pembeli (booking dan PO)</legend>
        <p className="mt-1 text-[13px] text-mocha-700">Pembeli memilih satu dari yang Anda centang. DP dihitung dari harga ular saja, kelipatan 10% antara 30–90%.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {PILIHAN.map((n) => (
            <button key={n} type="button" aria-pressed={opsi.includes(n)} onClick={() => ganti(n)}
              className={`tombol-tekan h-11 min-w-[64px] rounded-pil border px-4 text-[15px] ${opsi.includes(n) ? "border-mocha-900 font-medium text-krem" : "border-sand bg-putih-hangat"}`}
              style={opsi.includes(n) ? { background: "var(--g-tombol)" } : undefined}>{n}%</button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1.5 text-sm font-medium">DP PO yang terpilih lebih dulu
        <select className={inp} value={poSah} onChange={(e) => setPoAwal(Number(e.target.value))}>{opsi.map((n) => <option key={n} value={n}>{n}%</option>)}</select>
        <span className="text-[13px] font-normal text-mocha-700">Hanya pilihan awal di formulir PO. Pembeli tetap bisa memilih opsi DP lain di atas.</span>
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium">Biaya makan booking per minggu (Rp)
        <input className={inp} inputMode="numeric" value={titikRibuan(makan)} onChange={(e) => setMakan(angka(e.target.value))} />
        <span className="tabular text-[13px] font-normal text-mocha-700">{formatRupiah(Number(makan || 0))} per minggu makan, dibayar saat pelunasan.</span>
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium">Masa booking maksimal (hari)
        <input className={inp} inputMode="numeric" value={hari} onChange={(e) => setHari(angka(e.target.value))} />
        <span className="text-[13px] font-normal text-mocha-700">Dihitung sejak DP di-acc. Lewat batas tanpa pelunasan, booking kedaluwarsa dan DP hangus.</span>
      </label>

      <div><button type="button" disabled={proses} onClick={simpan} className={tombolUtama} style={{ background: "var(--g-tombol)" }}>Simpan</button></div>
    </section>
  );
}
