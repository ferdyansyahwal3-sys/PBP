/** Isi email pemberitahuan selain nota. Murni (tanpa server/env), memakai kerangka yang sama dengan nota. */
import type { Rekening } from "../hitung/types";
import type { DetailAdmin } from "../repo/transaksi-types";
import { rp, susun, tanggal, tautanWa, TOKO, W, type Baris, type IsiEmail, type Nota } from "./nota";

export type JenisNotif =
  | "pesanan_dibuat" | "bukti_ditolak" | "tagihan" | "dikirim" | "ongkir_tambahan" | "ongkir_ditolak"
  | "batal" | "kedaluwarsa" | "retur" | "refund" | "foto_makan"
  | "admin_pesanan" | "admin_bukti";

export interface KonteksNotif {
  situs: string;
  wa?: string | null;
  rekening?: Rekening[];
  /** ongkir tambahan yang dimaksud */
  token?: string;
  tambahanId?: string;
  /** keterangan foto makan */
  keterangan?: string;
}

export const untukAdmin = (j: JenisNotif) => j === "admin_pesanan" || j === "admin_bukti";

const waktu = (iso: string) => `${tanggal(iso)} pukul ${new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" })} WIB`;
const JENIS = { penuh: "Pembayaran penuh", dp: "DP", pelunasan: "Pelunasan" } as const;
const TIPE = { order: "Order", booking: "Booking", po: "Pre-order" } as const;

/** null = tidak ada yang perlu dikabarkan (data yang dibutuhkan tidak ada). */
export function buatNotif(j: JenisNotif, d: DetailAdmin, k: KonteksNotif): Nota | null {
  const { order: o } = d;
  const dasar = k.situs.replace(/\/$/, "");
  const ular = d.ular?.nama ?? "ball python";
  const wa = tautanWa(k.wa, o.kode);
  const link = (teks: string, path: string) => (dasar ? [{ teks, url: `${dasar}${path}` }] : []);
  const tombolWa = wa ? [{ teks: "Chat WhatsApp", url: wa }] : [];
  const lacak = link("Lihat pesanan", `/pesanan/${encodeURIComponent(o.kode)}`);
  const info: [string, string][] = [["Nomor", o.kode], ["Ular", ular]];
  const rekening: [string, Baris[]][] = [["Transfer ke rekening", (k.rekening ?? []).map((r) => ({ label: r.bank, ket: r.atas_nama ? `a.n. ${r.atas_nama}` : "", nilai: r.qris ? "Unduh di halaman pesanan" : r.no }))]];
  const dp = d.payments.some((p) => p.status === "acc" && p.jenis === "dp");

  /** Email ke pembeli: subjek diawali judul singkat, sapaan dan tombol seragam. */
  const buat = (subjek: string, isi: Omit<IsiEmail, "subjek" | "sapa" | "kode" | "ringkas">): Nota =>
    susun({ subjek: `${subjek} ${o.kode} · ${TOKO}`, sapa: `Halo ${o.nama},`, kode: o.kode, ringkas: isi.sorot?.teks ?? isi.pembuka, ...isi }, k.situs);

  switch (j) {
    case "pesanan_dibuat": {
      const nominal = o.tipe === "order" ? o.total : (o.dp_nominal ?? 0);
      return buat("Menunggu pembayaran", {
        judul: "Pesanan diterima", cap: { teks: "Belum dibayar", warna: W.belum },
        pembuka: `Pesanan ${o.kode} sudah kami catat. Selesaikan pembayaran lalu kirim bukti transfernya.`,
        info: [...info, ["Jenis", TIPE[o.tipe]]],
        bagian: [["Rincian pesanan", [
          { label: ular, nilai: rp(d.biaya.harga + (d.biaya.diskon ?? 0)) },
          ...(d.biaya.diskon ? [{ label: `Diskon ${d.biaya.kodeDiskon ?? ""}`.trim(), nilai: `-${rp(d.biaya.diskon)}` }] : []),
          { label: "Ongkir", nilai: rp(d.biaya.ongkir) },
          { label: "Total", nilai: rp(d.biaya.total), tebal: true },
        ]], ...rekening],
        sorot: { teks: `Bayar ${o.tipe === "order" ? "" : "DP "}${rp(nominal)}${o.batas_bayar ? ` sebelum ${waktu(o.batas_bayar)}` : ""}.`, warna: W.belum },
        tombol: [...link("Kirim bukti bayar", `/pesanan/${encodeURIComponent(o.kode)}`), ...tombolWa],
      });
    }
    case "bukti_ditolak": {
      const p = [...d.payments].reverse().find((x) => x.status === "ditolak");
      if (!p) return null;
      const pelunasan = p.jenis === "pelunasan" && o.token_tagihan;
      const batas = pelunasan ? o.booking_batas : o.batas_bayar;
      return buat("Bukti pembayaran ditolak", {
        judul: "Bukti ditolak", cap: { teks: "Perlu dikirim ulang", warna: W.batal },
        pembuka: `Bukti pembayaran untuk pesanan ${o.kode} belum bisa kami terima.`,
        info: [...info, ["Jenis bayar", JENIS[p.jenis]], ["Nominal", rp(p.nominal)]],
        sorot: { teks: `Alasan: ${p.alasan_tolak ?? "-"}`, warna: W.batal },
        bagian: batas ? [["Batas kirim ulang", [{ label: "Paling lambat", nilai: tanggal(batas), ket: waktu(batas).split(" pukul ")[1] }]]] : [],
        tombol: [...(pelunasan ? link("Kirim ulang bukti", `/tagihan/${o.token_tagihan}`) : link("Kirim ulang bukti", `/pesanan/${encodeURIComponent(o.kode)}`)), ...tombolWa],
      });
    }
    case "tagihan": {
      if (!o.token_tagihan) return null;
      return buat("Tagihan pelunasan", {
        judul: "Tagihan pelunasan", cap: { teks: "Belum lunas", warna: W.belum },
        pembuka: `Tagihan pelunasan untuk pesanan ${o.kode} sudah siap.`,
        info,
        bagian: [["Rincian pelunasan", [
          { label: "Harga", nilai: rp(d.biaya.harga + (d.biaya.diskon ?? 0)) },
          ...(d.biaya.diskon ? [{ label: `Diskon ${d.biaya.kodeDiskon ?? ""}`.trim(), nilai: `-${rp(d.biaya.diskon)}` }] : []),
          { label: "Ongkir", nilai: rp(d.biaya.ongkir) },
          ...(d.biaya.biayaMakan ? [{ label: "Biaya makan", nilai: rp(d.biaya.biayaMakan) }] : []),
          { label: "Sudah dibayar", nilai: `-${rp(d.biaya.dibayar)}` },
          { label: "Harus dibayar", nilai: rp(d.biaya.sisa), tebal: true },
        ]]],
        sorot: {
          teks: o.tipe === "booking" && o.booking_batas ? `Lunasi sebelum ${tanggal(o.booking_batas)}. Lewat dari itu, DP hangus sesuai aturan booking.` : `Lunasi ${rp(d.biaya.sisa)} lewat tombol di bawah.`,
          warna: W.belum,
        },
        tombol: [...link("Bayar pelunasan", `/tagihan/${o.token_tagihan}`), ...tombolWa],
      });
    }
    case "dikirim":
      return buat("Pesanan dikirim", {
        judul: "Pesanan dikirim", cap: { teks: "Dikirim", warna: W.lunas },
        pembuka: `Pesanan ${o.kode} sudah kami serahkan ke kurir.`,
        info: [...info, ["Kurir", o.kurir ?? "-"], ["No. resi", o.no_resi ?? "-"]],
        sorot: { teks: "Isinya hewan hidup. Pastikan ada orang yang menerima paket di alamat tujuan.", warna: W.belum },
        alamat: { judul: "Dikirim ke", tebal: [o.nama, o.hp].filter(Boolean).join(" · "), isi: [o.alamat, o.kota, o.wilayah_kunci, o.kode_pos].filter(Boolean).join(", ") },
        tombol: [...lacak, ...tombolWa],
      });
    case "ongkir_tambahan":
    case "ongkir_ditolak": {
      const t = d.tambahan.find((x) => (k.tambahanId ? x.id === k.tambahanId : x.token === k.token));
      if (!t) return null;
      const ditolak = j === "ongkir_ditolak";
      return buat(ditolak ? "Bukti ongkir tambahan ditolak" : "Ongkir tambahan", {
        judul: ditolak ? "Bukti ditolak" : "Ongkir tambahan", cap: { teks: ditolak ? "Perlu dikirim ulang" : "Belum dibayar", warna: ditolak ? W.batal : W.belum },
        pembuka: ditolak ? `Bukti ongkir tambahan untuk pesanan ${o.kode} belum bisa kami terima.` : `Ada ongkir tambahan untuk pesanan ${o.kode}.`,
        info: [...info, ["Keterangan", t.catatan], ["Nominal", rp(t.nominal)]],
        sorot: ditolak ? { teks: `Alasan: ${t.alasan_tolak ?? "-"}`, warna: W.batal } : { teks: `Mohon bayar ${rp(t.nominal)} supaya pesanan bisa diproses sesuai keterangan.`, warna: W.belum },
        tombol: [...link(ditolak ? "Kirim ulang bukti" : "Bayar ongkir", `/ongkir/${t.token}`), ...tombolWa],
      });
    }
    case "batal":
    case "kedaluwarsa": {
      const batal = j === "batal";
      const hangus = o.tipe === "booking" && dp;
      const kembali = batal && !hangus ? d.refundDefault : 0;
      const sebab = batal
        ? `Pesanan ${o.kode} dibatalkan.`
        : hangus ? `Masa booking pesanan ${o.kode} berakhir tanpa pelunasan.` : `Batas waktu pembayaran pesanan ${o.kode} sudah lewat.`;
      return buat(batal ? "Pesanan dibatalkan" : "Pesanan kedaluwarsa", {
        judul: batal ? "Pesanan dibatalkan" : "Pesanan kedaluwarsa", cap: { teks: batal ? "Dibatalkan" : "Kedaluwarsa", warna: W.batal },
        pembuka: sebab,
        info,
        sorot: {
          teks: hangus ? "DP hangus sesuai aturan booking dan ular kami buka kembali."
            : kembali > 0 ? `Pembayaranmu ${rp(kembali)} akan kami kembalikan. Kirim nama bank, nomor rekening, dan nama pemiliknya lewat WhatsApp.`
              : "Ular kembali tersedia. Kamu bisa memesan lagi kalau masih ada.",
          warna: W.batal,
        },
        tombol: [...tombolWa, ...lacak],
      });
    }
    case "retur":
      return buat("Klaim garansi dicatat", {
        judul: "Klaim dicatat", cap: { teks: "Retur", warna: W.belum },
        pembuka: `Klaim untuk pesanan ${o.kode} sudah kami catat.`,
        info: [...info, ["Alasan", o.retur_alasan ?? "-"], ...(o.refund_nominal ? [["Nilai refund", rp(o.refund_nominal)] as [string, string]] : [])],
        sorot: { teks: o.refund_nominal ? "Kirim nama bank, nomor rekening, dan nama pemiliknya lewat WhatsApp supaya refund bisa diproses." : "Kami akan menghubungimu untuk langkah berikutnya.", warna: W.belum },
        tombol: [...tombolWa, ...lacak],
      });
    case "refund":
      if (!o.refund_nominal) return null;
      return buat("Refund sudah dikirim", {
        judul: "Refund dikirim", cap: { teks: "Selesai", warna: W.lunas },
        pembuka: `Pengembalian dana untuk pesanan ${o.kode} sudah kami transfer.`,
        info: [...info, ...(o.refund_pada ? [["Tanggal", tanggal(o.refund_pada)] as [string, string]] : [])],
        sorot: { teks: `Nominal refund: ${rp(o.refund_nominal)}. Cek mutasi rekeningmu.`, warna: W.lunas },
        tombol: [...tombolWa, ...lacak],
      });
    case "foto_makan":
      return buat("Foto makan baru", {
        judul: "Ularmu sudah makan", pembuka: `Ada foto makan baru untuk pesanan ${o.kode}.`,
        info: [...info, ...(k.keterangan?.trim() ? [["Keterangan", k.keterangan.trim()] as [string, string]] : []), ["Foto ke", String(d.fotoMakan.length)]],
        sorot: { teks: "Masuk ke akunmu lalu buka halaman pesanan untuk melihat fotonya.", warna: W.lunas },
        tombol: [...link("Lihat foto", `/pesanan/${encodeURIComponent(o.kode)}`), ...tombolWa],
      });
    case "admin_pesanan":
    case "admin_bukti": {
      const baru = j === "admin_pesanan";
      const p = [...d.payments].reverse().find((x) => x.status === "menunggu");
      const t = d.tambahan.find((x) => x.status === "menunggu_konfirmasi");
      const bukti = p ? { jenis: JENIS[p.jenis] as string, nominal: p.nominal, rekening: p.rekening_tujuan } : t ? { jenis: `Ongkir tambahan (${t.catatan})`, nominal: t.nominal, rekening: t.rekening_tujuan } : null;
      if (!baru && !bukti) return null;
      const judul = baru ? "Pesanan baru" : "Bukti transfer masuk";
      return susun({
        subjek: `[Admin] ${judul} ${o.kode} · ${ular}`, judul, sapa: "Halo admin,", kode: o.kode,
        pembuka: baru ? `Ada pesanan baru ${o.kode}. Pembeli belum membayar.` : `Pembeli mengirim bukti transfer untuk pesanan ${o.kode}. Cek mutasi rekening dulu sebelum menerima.`,
        ringkas: `${o.nama} · ${ular} · ${rp(bukti?.nominal ?? o.total)}`,
        info: [...info, ["Pembeli", o.nama], ["HP", o.hp], ["Jenis", TIPE[o.tipe]],
          ...(baru ? [["Total", rp(o.total)] as [string, string]] : [["Pembayaran", bukti!.jenis], ["Nominal", rp(bukti!.nominal)], ["Ke rekening", bukti!.rekening ?? "-"]] as [string, string][])],
        tombol: link("Buka di admin", `/admin/transaksi/${o.id}`),
        kaki: `Pemberitahuan otomatis untuk admin ${TOKO}.`,
      }, k.situs);
    }
  }
}
