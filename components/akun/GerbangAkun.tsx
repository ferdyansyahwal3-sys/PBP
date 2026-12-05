import { googleAktif, repoAkun } from "@/lib/repo/akun";
import { DialogWajib } from "./DialogWajib";

/**
 * Dipasang di layout toko (bukan di halaman order/lacak): muncul di halaman mana pun selama browser ini
 * punya pesanan yang sudah dibayar tapi belum punya akun. Pindah halaman tidak melewatinya.
 */
export async function GerbangAkun({ wa }: { wa: string }) {
  const w = await repoAkun.pesananWajibAkun();
  if (!w) return null;
  return <DialogWajib kode={w.kode} nama={w.profil.nama} email={w.profil.email} google={googleAktif()} wa={wa} />;
}
