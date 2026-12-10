import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { getAdmin } from "@/lib/auth";
import { repo } from "@/lib/repo";
import { FormMasuk } from "./FormMasuk";
import "./masuk.css";

export const metadata: Metadata = { title: "Masuk" };

export default async function Masuk() {
  // Setelah login, Next merender ulang halaman ini di dalam request aksi itu juga. Jangan redirect di situ:
  // FormMasuk yang menampilkan layar memuat lalu pindah ke dashboard.
  if ((await getAdmin()) && !(await headers()).has("next-action")) redirect("/admin/ular");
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

      {/* Panel samping (laptop): logo toko di tengah */}
      <aside className="ms-side">
        <div className="ms-mesh" aria-hidden="true"><i /><i /><i /></div>
        <Link href="/" aria-label="Presiden Ball Phyton, beranda" className="ms-logo ms-logo-putih ms-logo-besar">
          {/* eslint-disable-next-line @next/next/no-img-element -- vektor, tidak perlu dioptimasi */}
          <img src="/brand/logo-pbp.svg" alt="PBP" width={298} height={100} />
        </Link>
        <div className="ms-ruang" aria-hidden="true">
          {chip.map((c, i) => (
            <span key={c.t} className={`ms-ob ms-chipstat ms-pos${i + 1}`}><span className="dot" /><b>{c.n}</b> {c.t}</span>
          ))}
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
