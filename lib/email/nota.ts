/** Isi email nota/invoice dan kerangka bersama semua email toko. Murni (tanpa server/env) supaya bisa diuji dengan node --test. */
import type { DetailAdmin } from "../repo/transaksi-types";

export interface Nota { subjek: string; html: string; teks: string }
export interface InfoToko { wa?: string | null }

export const TOKO = "Presiden Ball Phyton";
export const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;
export const aman = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const tanggal = (iso: string) => new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
const JENIS = { penuh: "Pembayaran penuh", dp: "DP", pelunasan: "Pelunasan" } as const;
const TIPE = { order: "Order", booking: "Booking", po: "Pre-order" } as const;

// Warna mengikuti token toko (app/globals.css). Email tidak bisa memakai variabel CSS.
export const W = { latar: "#FBF3E4", kartu: "#FFFDF9", mocha: "#553714", muted: "#755234", garis: "#E0D1BA", emas: "#F2CF98", lunas: "#5B6A36", belum: "#8A5422", batal: "#A3402E" };
const SERIF = "'Cormorant Garamond',Georgia,'Times New Roman',serif";
const SANS = "Jost,Arial,Helvetica,sans-serif";

export type Baris = { label: string; ket?: string; nilai: string; tebal?: boolean };

export interface IsiEmail {
  subjek: string;
  /** teks pratinjau di daftar inbox */
  ringkas: string;
  judul: string;
  cap?: { teks: string; warna: string };
  sapa: string;
  pembuka: string;
  /** kode pesanan di pembuka tidak boleh terpotong di tanda hubung */
  kode: string;
  info?: [string, string][];
  bagian?: [string, Baris[]][];
  sorot?: { teks: string; warna: string };
  alamat?: { judul: string; tebal: string; isi: string };
  tombol?: { teks: string; url: string }[];
  kaki?: string;
}

export const tautanWa = (wa: string | null | undefined, kode: string) => {
  const angka = (wa ?? "").replace(/\D/g, "").replace(/^0/, "62");
  return angka ? `https://wa.me/${angka}?text=${encodeURIComponent(`Halo, saya mau tanya soal pesanan ${kode}.`)}` : null;
};

/** HTML (tabel + gaya sebaris, supaya utuh di Gmail HP dan laptop) dan versi teks, disusun dari data yang sama. */
export function susun(e: IsiEmail, situs: string): Nota {
  const dasar = situs.replace(/\/$/, "");
  const info = e.info ?? [];
  const bagian = (e.bagian ?? []).filter(([, x]) => x.length);
  const tombol = e.tombol ?? [];
  const kaki = e.kaki ?? `Email ini dikirim otomatis oleh ${TOKO}.`;

  const tabel = (isi: string, gaya = "") => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;${gaya}">${isi}</table>`;
  const eyebrow = (t: string) => `<p style="margin:28px 0 6px;font-family:${SANS};font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${W.muted}">${aman(t)}</p>`;
  const bungkus = "word-break:break-word;overflow-wrap:anywhere";
  const barisHtml = (x: Baris) => {
    const garis = x.tebal ? `border-top:2px solid ${W.mocha}` : `border-top:1px solid ${W.garis}`;
    const huruf = `font-family:${SANS};font-size:14px;line-height:1.5;color:${W.mocha};${x.tebal ? "font-weight:bold;" : ""}`;
    return `<tr><td valign="top" style="padding:10px 12px 10px 0;${garis};${huruf}${bungkus}">${aman(x.label)}${x.ket ? `<br><span style="font-size:12px;font-weight:normal;color:${W.muted}">${aman(x.ket)}</span>` : ""}</td><td valign="top" align="right" style="padding:10px 0;${garis};${huruf}white-space:nowrap">${aman(x.nilai)}</td></tr>`;
  };
  // Tombol berdampingan, termasuk di HP: satu baris tabel, lebar dibagi rata, tinggi otomatis sama.
  const tombolHtml = () => {
    const sel = tombol.map((t, i) =>
      `<td align="center" valign="middle" width="${tombol.length > 1 ? "50%" : "100%"}" bgcolor="${i === 0 ? W.mocha : W.kartu}" style="border-radius:999px;border:1px solid ${W.mocha}"><a href="${aman(t.url)}" style="display:block;padding:13px 6px;font-family:${SANS};font-size:13px;line-height:1.3;font-weight:bold;color:${i === 0 ? W.kartu : W.mocha};text-decoration:none">${aman(t.teks)}</a></td>`);
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="8" border="0" align="center" style="width:100%;max-width:${tombol.length > 1 ? 380 : 220}px;margin:20px auto 0;border-collapse:separate"><tr>${sel.join("")}</tr></table>`;
  };

  const logo = dasar ? `<img src="${aman(`${dasar}/brand/logo-pbp-email.png`)}" width="108" height="36" alt="PBP" style="display:block;margin:0 auto 8px;border:0;color:${W.emas};font-family:${SERIF};font-size:24px">` : "";
  const cap = e.cap ? `<td valign="middle" align="right" style="padding-left:10px"><span style="display:inline-block;padding:6px 14px;border-radius:999px;background:${e.cap.warna};color:#ffffff;font-family:${SANS};font-size:12px;font-weight:bold;white-space:nowrap">${aman(e.cap.teks)}</span></td>` : "";

  const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${aman(e.subjek)}</title></head>
<body style="margin:0;padding:0;background:${W.latar};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${aman(e.ringkas)}</div>
${tabel(`<tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;border-collapse:separate;background:${W.kartu};border:1px solid ${W.garis};border-radius:18px;text-align:left">
<tr><td align="center" bgcolor="${W.mocha}" style="padding:22px 20px;border-radius:17px 17px 0 0">${logo}<span style="font-family:${SERIF};font-size:22px;font-weight:bold;color:${W.kartu}">${TOKO}</span></td></tr>
<tr><td style="padding:24px 22px 28px">
${tabel(`<tr><td valign="middle" style="font-family:${SERIF};font-size:${e.judul.length > 8 ? 24 : 28}px;line-height:1.2;font-weight:bold;color:${W.mocha}">${aman(e.judul)}</td>${cap}</tr>`)}
<p style="margin:16px 0 0;font-family:${SANS};font-size:14px;line-height:1.6;color:${W.mocha};${bungkus}">${aman(e.sapa)}<br>${aman(e.pembuka).replace(aman(e.kode), `<span style="white-space:nowrap">${aman(e.kode)}</span>`)}</p>
${info.length ? tabel(info.map(([k, v]) => `<tr><td valign="top" style="padding:3px 12px 3px 0;font-family:${SANS};font-size:13px;color:${W.muted};white-space:nowrap">${aman(k)}</td><td valign="top" align="right" style="padding:3px 0;font-family:${SANS};font-size:13px;font-weight:bold;color:${W.mocha};${bungkus}">${aman(v)}</td></tr>`).join(""), "margin-top:16px") : ""}
${bagian.map(([j, x]) => eyebrow(j) + tabel(x.map(barisHtml).join(""))).join("\n")}
${e.sorot ? tabel(`<tr><td bgcolor="${W.latar}" style="padding:14px 16px;border-radius:12px;font-family:${SANS};font-size:15px;line-height:1.5;font-weight:bold;color:${e.sorot.warna};${bungkus}">${aman(e.sorot.teks)}</td></tr>`, "margin-top:18px;border-collapse:separate") : ""}
${e.alamat ? `${eyebrow(e.alamat.judul)}<p style="margin:0;font-family:${SANS};font-size:14px;line-height:1.6;color:${W.mocha};${bungkus}"><strong>${aman(e.alamat.tebal)}</strong><br>${aman(e.alamat.isi)}</p>` : ""}
${tombol.length ? tombolHtml() : ""}
</td></tr></table>
<p style="max-width:520px;margin:14px auto 0;font-family:${SANS};font-size:12px;line-height:1.6;color:${W.muted};text-align:center">${aman(kaki)}</p>
</td></tr>`, `background:${W.latar}`)}
</body></html>`;

  const teks = [
    `${TOKO} · ${e.judul}${e.cap ? ` (${e.cap.teks})` : ""}`, "",
    e.sapa, e.pembuka,
    ...(info.length ? ["", ...info.map(([k, v]) => `${k}: ${v}`)] : []),
    ...bagian.flatMap(([j, x]) => ["", `${j}:`, ...x.map((r) => `${r.label}${r.ket ? ` (${r.ket})` : ""}: ${r.nilai}`)]),
    ...(e.sorot ? ["", e.sorot.teks] : []),
    ...(e.alamat ? ["", `${e.alamat.judul}:`, e.alamat.tebal, e.alamat.isi] : []),
    ...(tombol.length ? ["", ...tombol.map((t) => `${t.teks}: ${t.url}`)] : []),
    "", kaki,
  ].join("\n");
  return { subjek: e.subjek, html, teks };
}

export function buatNota(d: DetailAdmin, situs: string, toko: InfoToko = {}): Nota {
  const { order: o, biaya: b } = d;
  const lunas = b.sisa === 0;
  const gugur = d.status === "batal" || d.status === "kedaluwarsa" || d.status === "retur";
  const judul = lunas ? "Invoice" : "Nota pembayaran";
  const subjek = `${lunas ? "Invoice lunas" : "Nota pembayaran"} ${o.kode} · ${TOKO}`;
  const cap = gugur ? { teks: d.label, warna: W.batal } : lunas ? { teks: "Lunas", warna: W.lunas } : { teks: "Belum lunas", warna: W.belum };

  const sapa = `Halo ${o.nama},`;
  const pembuka = gugur
    ? `Ini catatan pembayaran untuk ${TIPE[o.tipe].toLowerCase()} ${o.kode}.`
    : `Pembayaran kamu sudah kami terima. Berikut ${lunas ? "invoice" : "nota"} untuk ${TIPE[o.tipe].toLowerCase()} ${o.kode}.`;
  const tutup = gugur
    ? `Status pesanan: ${d.label}. Hubungi kami bila ada pertanyaan.`
    : lunas ? "Pembayaran sudah lunas. Terima kasih." : `Sisa yang belum dibayar: ${rp(b.sisa)}.`;

  const info: [string, string][] = [
    ["Nomor", o.kode],
    ["Tanggal pesan", tanggal(o.dibuat_pada)],
    ["Jenis", TIPE[o.tipe]],
    ["Status pesanan", d.label],
  ];
  const rincian: Baris[] = [
    { label: d.ular?.nama ?? "Ball python", ket: d.ular && d.ular.morph !== d.ular.nama ? d.ular.morph : undefined, nilai: rp(b.harga + (b.diskon ?? 0)) },
    ...(b.diskon ? [{ label: `Diskon ${b.kodeDiskon ?? ""}`.trim(), nilai: `-${rp(b.diskon)}` }] : []),
    { label: "Ongkir", nilai: rp(b.ongkir) },
    ...(b.biayaMakan ? [{ label: "Biaya makan", nilai: rp(b.biayaMakan) }] : []),
    { label: "Total", nilai: rp(b.total), tebal: true },
  ];
  const diterima = d.payments.filter((p) => p.status === "acc");
  const bayar: Baris[] = diterima.map((p) => ({ label: JENIS[p.jenis], ket: tanggal(p.dikonfirmasi_pada ?? p.dibuat_pada), nilai: rp(p.nominal) }));
  if (bayar.length) {
    bayar.push({ label: "Total dibayar", nilai: rp(b.dibayar), tebal: true });
    if (!lunas && !gugur) bayar.push({ label: "Sisa tagihan", nilai: rp(b.sisa), tebal: true });
  }
  const tambahan: Baris[] = d.tambahan
    .filter((t) => t.status === "acc")
    .map((t) => ({ label: t.catatan || "Ongkir tambahan", ket: `Dibayar ${tanggal(t.dikonfirmasi_pada ?? t.dibuat_pada)}`, nilai: rp(t.nominal) }));
  const bagian: [string, Baris[]][] = ([["Rincian pesanan", rincian], ["Pembayaran diterima", bayar], ["Ongkir tambahan (di luar total)", tambahan]] as [string, Baris[]][]);

  const dasar = situs.replace(/\/$/, "");
  const wa = tautanWa(toko.wa, o.kode);
  return susun({
    subjek, judul, cap, sapa, pembuka, kode: o.kode, info, bagian,
    ringkas: `${judul} ${o.kode} · ${cap.teks} · Total ${rp(b.total)}`,
    sorot: { teks: tutup, warna: cap.warna },
    alamat: { judul: "Dikirim ke", tebal: [o.nama, o.hp].filter(Boolean).join(" · "), isi: [o.alamat, o.kota, o.wilayah_kunci, o.kode_pos].filter(Boolean).join(", ") },
    tombol: [...(dasar ? [{ teks: "Lacak pesanan", url: `${dasar}/pesanan/${encodeURIComponent(o.kode)}` }] : []), ...(wa ? [{ teks: "Chat WhatsApp", url: wa }] : [])],
    kaki: `Email ini dikirim otomatis oleh ${TOKO}. Simpan sebagai bukti pembayaran.`,
  }, situs);
}
