/** Isi email "ular baru". Murni (tanpa server/env), kerangka sama dengan nota. */
import { rp, susun, TOKO, type Nota } from "./nota";

export interface UlarKabar { nama: string; slug: string; morph: string; jenis_kelamin: string; harga: number }

export function emailUlarBaru(ular: UlarKabar[], situs: string, linkBerhenti: string): Nota {
  const dasar = situs.replace(/\/$/, "");
  const satu = ular.length === 1 ? ular[0] : null;
  const judul = satu ? `Ular baru: ${satu.nama}` : `${ular.length} ular baru`;
  return susun({
    subjek: `${judul} · ${TOKO}`,
    ringkas: ular.map((u) => u.nama).join(", "),
    judul,
    sapa: "Halo,",
    pembuka: satu ? "Ada ball python baru di katalog kami." : "Ada beberapa ball python baru di katalog kami.",
    kode: "",
    bagian: [["Baru masuk", ular.map((u) => ({ label: u.nama, ket: [u.morph !== u.nama && u.morph, u.jenis_kelamin].filter(Boolean).join(" · "), nilai: rp(u.harga) }))]],
    tombol: [{ teks: satu ? "Lihat ular" : "Lihat katalog", url: `${dasar}${satu ? `/ular/${satu.slug}` : "/katalog"}` }, { teks: "Berhenti dikabari", url: linkBerhenti }],
    kaki: `Kamu menerima email ini karena punya akun di ${TOKO}. Email nota pesanan tetap dikirim walau kabar ini dimatikan.`,
  }, dasar);
}
