import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TamanLogin } from "@/components/admin/TamanLogin";
import { Logo } from "@/components/Logo";
import { getAdmin } from "@/lib/auth";
import { FormMasuk } from "./FormMasuk";
import "./masuk.css";

export const metadata: Metadata = { title: "Masuk" };

export default async function Masuk() {
  if (await getAdmin()) redirect("/admin/ular");
  return (
    <div className="ms">
      <div className="ms-latar" aria-hidden="true"><i /><i /><i /></div>

      {/* Panel samping (laptop): taman, ular di pohon */}
      <aside className="ms-side" aria-hidden="true">
        <TamanLogin className="ms-taman" />
        <div className="ms-foto" />
        <div className="ms-skrim" />
        <div className="ms-mesh"><i /><i /><i /></div>
        <div className="ms-logo ms-logo-putih"><Logo tinggi={34} /></div>
        <div className="ms-ruang">
          <div className="ms-ob ms-chip"><span className="dot" />2 menunggu ACC</div>
          <div className="ms-ob ms-chip2"><span className="dot" />Ular ditahan 24 jam</div>
        </div>
        <div className="ms-bawah">
          <span className="ms-pilbadge"><span className="dot" />Ruang kendali pengelola</span>
          <div className="ms-judul">
            <span>Kelola ular, <em>tanpa ribet.</em></span>
            <span>Stok dan pesanan <em>terhitung sendiri.</em></span>
            <span>Kamu tinggal <em>ACC.</em></span>
          </div>
          <div className="ms-langkah">
            <div className="ms-lk"><b>1</b><span>Pembeli order dan bayar lewat satu link</span></div>
            <div className="ms-lk"><b>2</b><span>Ular otomatis ditahan selama menunggu</span></div>
            <div className="ms-lk"><b>3</b><span>Cek bukti bayar, lalu ACC</span></div>
          </div>
        </div>
      </aside>

      <main className="ms-main" id="isi">
        <div className="ms-atas">
          <div className="ms-logo"><Logo tinggi={32} /></div>
        </div>
        <div className="ms-kotak">
          <div className="ms-kepala" style={{ "--i": 0 } as React.CSSProperties}>
            <h1 className="ms-h1">Selamat datang kembali</h1>
            <p className="ms-sub">Khusus pengelola toko.</p>
          </div>
          <FormMasuk />
        </div>
        <p className="ms-legal">Halaman ini hanya untuk admin Presiden Ball Phyton.</p>
      </main>
    </div>
  );
}
