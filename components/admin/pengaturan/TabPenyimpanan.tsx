"use client";
import { useState, useTransition } from "react";
import { useToast } from "@/components/admin/Toast";
import { hapusBerkasYatimAksi, lihatBerkasYatimAksi } from "@/app/admin/(panel)/pengaturan/aksi-berkas";
import { tombolUtama } from "@/components/transaksi/admin/Dialog";
import type { HasilCek } from "@/lib/repo/berkas-yatim";

const mb = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Tab Penyimpanan: cari dan hapus berkas yatim di bucket media. Lihat dulu; hapus hanya setelah admin menekan konfirmasi. */
export function TabPenyimpanan() {
  const toast = useToast();
  const [proses, mulai] = useTransition();
  const [hasil, setHasil] = useState<HasilCek | null>(null);
  const [yakin, setYakin] = useState(false);

  const periksa = () => mulai(async () => {
    setYakin(false);
    const h = await lihatBerkasYatimAksi();
    if (!h.ok) return toast(h.error, true);
    setHasil(h.data);
  });
  const hapus = () => mulai(async () => {
    if (!hasil) return;
    const h = await hapusBerkasYatimAksi(hasil.yatim.map((b) => b.nama));
    setYakin(false);
    if (!h.ok) return toast(h.error, true);
    toast(`${h.data.dihapus} berkas dihapus${h.data.dilewati ? `, ${h.data.dilewati} dilewati karena sekarang dipakai` : ""}`);
    const l = await lihatBerkasYatimAksi();
    if (l.ok) setHasil(l.data);
  });

  return (
    <section className="mt-6 flex flex-col gap-4 rounded-[22px] border border-sand bg-putih-hangat p-5 lg:p-6">
      <div>
        <h2 className="font-display text-2xl font-semibold">Penyimpanan</h2>
        <p className="mt-1 text-[15px] text-mocha-700">Cari foto dan video di penyimpanan yang tidak dipakai data apa pun (sisa foto yang diganti atau tidak jadi disimpan). Berkas yang masih dipakai ular, indukan, testimoni, atau konten mana pun tidak pernah ikut terhapus, dan berkas yang baru diunggah (kurang dari 24 jam) dilewati. Pemeriksaan hanya melihat; tidak ada yang terhapus sebelum kamu menekan konfirmasi.</p>
      </div>
      <div><button type="button" disabled={proses} onClick={periksa} className={tombolUtama} style={{ background: "var(--g-tombol)" }}>{proses && !yakin ? "Memeriksa…" : hasil ? "Periksa ulang" : "Periksa berkas yatim"}</button></div>

      {hasil && (
        <div className="flex flex-col gap-3">
          <p className="text-[14px] text-mocha-700">
            {hasil.jumlahBerkas} berkas di penyimpanan: {hasil.dipakai} dipakai{hasil.terlaluBaru ? `, ${hasil.terlaluBaru} terlalu baru` : ""}{hasil.dilindungi ? `, ${hasil.dilindungi} dilindungi` : ""}.
          </p>
          {hasil.yatim.length === 0 ? (
            <p className="rounded-[16px] border border-sand p-4 text-[15px]">Tidak ada berkas yatim. Semuanya dipakai atau masih baru.</p>
          ) : (
            <>
              <p className="text-[15px] font-medium">{hasil.yatim.length} berkas yatim, total {mb(hasil.totalUkuran)}</p>
              <ul className="max-h-[320px] divide-y divide-sand overflow-y-auto rounded-[16px] border border-sand text-[13px]">
                {hasil.yatim.map((b) => (
                  <li key={b.nama} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <span className="min-w-0 truncate font-mono">{b.nama}</span>
                    <span className="shrink-0 tabular text-mocha-700">{mb(b.ukuran)} · {new Date(b.dibuat).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</span>
                  </li>
                ))}
              </ul>
              {!yakin ? (
                <div><button type="button" disabled={proses} onClick={() => setYakin(true)} className="rounded-pil border border-bata px-6 py-3 text-[15px] font-medium text-bata">Hapus {hasil.yatim.length} berkas…</button></div>
              ) : (
                <div role="alert" className="flex flex-col gap-3 rounded-[16px] border border-bata p-4">
                  <p className="text-[15px]">Hapus {hasil.yatim.length} berkas ({mb(hasil.totalUkuran)}) secara permanen? Tidak bisa dibatalkan. Sebelum dihapus, sistem memeriksa ulang dan melewati berkas yang ternyata dipakai.</p>
                  <div className="flex flex-wrap gap-2.5">
                    <button type="button" disabled={proses} onClick={hapus} className="rounded-pil bg-bata px-6 py-3 text-[15px] font-medium text-krem disabled:opacity-60">{proses ? "Menghapus…" : "Ya, hapus"}</button>
                    <button type="button" disabled={proses} onClick={() => setYakin(false)} className="rounded-pil border border-sand px-6 py-3 text-[15px]">Batal</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
