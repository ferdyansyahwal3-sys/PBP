import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TamanLogin } from "@/components/admin/TamanLogin";
import { Logo } from "@/components/Logo";
import { getAdmin } from "@/lib/auth";
import { repo } from "@/lib/repo";
import { FormMasuk } from "./FormMasuk";
import "./masuk.css";

export const metadata: Metadata = { title: "Masuk" };

export default async function Masuk() {
  if (await getAdmin()) redirect("/admin/ular");
  // Hanya angka dari katalog publik (sudah terlihat semua pengunjung), bukan data pesanan.
  const ular = await repo.listUlarPublik().catch(() => []);
  const ready = ular.filter((u) => u.status.kode === "ready").length;
  const po = ular.filter((u) => u.status.kode === "po" || u.status.kode === "po_dipesan").length;
  const chip = [
    { n: ready, t: "ular ready" },
    { n: po, t: "ular PO" },
    { n: ular.length, t: "tampil di katalog" },
  ];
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
        <div className="ms-ruang" />
        <div className="ms-bawah">
          <span className="ms-pilbadge"><span className="dot" />Ruang kendali pengelola</span>
          <div className="ms-judul">
            <span>Kelola ular, <em>tanpa ribet.</em></span>
            <span>Stok dan pesanan <em>terhitung sendiri.</em></span>
            <span>Kamu tinggal <em>ACC.</em></span>
          </div>
          <div className="ms-stat">
            {chip.map((c) => (
              <span key={c.t} className="ms-ob ms-chipstat"><span className="dot" /><b>{c.n}</b> {c.t}</span>
            ))}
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
      </main>
    </div>
  );
}
