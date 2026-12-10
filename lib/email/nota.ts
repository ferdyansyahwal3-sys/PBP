/** Isi email nota/invoice. Murni (tanpa server/env) supaya bisa diuji dengan node --test. */
import type { DetailAdmin } from "../repo/transaksi-types";

export interface Nota { subjek: string; html: string; teks: string }
export interface InfoToko { wa?: string | null }

const TOKO = "Presiden Ball Phyton";
const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;
const aman = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const tanggal = (iso: string) => new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
const JENIS = { penuh: "Pembayaran penuh", dp: "DP", pelunasan: "Pelunasan" } as const;
const TIPE = { order: "Order", booking: "Booking", po: "Pre-order" } as const;

// Warna mengikuti token toko (app/globals.css). Email tidak bisa memakai variabel CSS.
const W = { latar: "#FBF3E4", kartu: "#FFFDF9", mocha: "#553714", muted: "#755234", garis: "#E0D1BA", emas: "#F2CF98", lunas: "#5B6A36", belum: "#8A5422", batal: "#A3402E" };
const SERIF = "'Cormorant Garamond',Georgia,'Times New Roman',serif";
const SANS = "Jost,Arial,Helvetica,sans-serif";

type Baris = { label: string; ket?: string; nilai: string; tebal?: boolean };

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
    { label: d.ular?.nama ?? "Ball python", ket: d.ular && d.ular.morph !== d.ular.nama ? d.ular.morph : undefined, nilai: rp(b.harga) },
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
  const bagian = ([["Rincian pesanan", rincian], ["Pembayaran diterima", bayar], ["Ongkir tambahan (di luar total)", tambahan]] as [string, Baris[]][]).filter(([, x]) => x.length);

  const penerima = [o.nama, o.hp].filter(Boolean).join(" · ");
  const alamat = [o.alamat, o.kota, o.wilayah_kunci, o.kode_pos].filter(Boolean).join(", ");
  const dasar = situs.replace(/\/$/, "");
  const lacak = dasar ? `${dasar}/pesanan/${encodeURIComponent(o.kode)}` : null;
  const angkaWa = (toko.wa ?? "").replace(/\D/g, "").replace(/^0/, "62");
  const wa = angkaWa ? `https://wa.me/${angkaWa}?text=${encodeURIComponent(`Halo, saya mau tanya soal pesanan ${o.kode}.`)}` : null;

  // ---------- HTML: tabel + gaya sebaris, supaya utuh di Gmail HP dan laptop ----------
  const tabel = (isi: string, gaya = "") => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;${gaya}">${isi}</table>`;
  const eyebrow = (t: string) => `<p style="margin:28px 0 6px;font-family:${SANS};font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${W.muted}">${aman(t)}</p>`;
  const bungkus = "word-break:break-word;overflow-wrap:anywhere";
  const barisHtml = (x: Baris) => {
    const garis = x.tebal ? `border-top:2px solid ${W.mocha}` : `border-top:1px solid ${W.garis}`;
    const huruf = `font-family:${SANS};font-size:14px;line-height:1.5;color:${W.mocha};${x.tebal ? "font-weight:bold;" : ""}`;
    return `<tr><td valign="top" style="padding:10px 12px 10px 0;${garis};${huruf}${bungkus}">${aman(x.label)}${x.ket ? `<br><span style="font-size:12px;font-weight:normal;color:${W.muted}">${aman(x.ket)}</span>` : ""}</td><td valign="top" align="right" style="padding:10px 0;${garis};${huruf}white-space:nowrap">${aman(x.nilai)}</td></tr>`;
  };
  const tombol = (href: string, teks: string, isi: boolean) =>
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto 10px"><tr><td align="center" bgcolor="${isi ? W.mocha : W.kartu}" style="border-radius:999px;border:1px solid ${W.mocha}"><a href="${aman(href)}" style="display:inline-block;padding:13px 30px;font-family:${SANS};font-size:14px;font-weight:bold;color:${isi ? W.kartu : W.mocha};text-decoration:none">${teks}</a></td></tr></table>`;

  const logo = dasar ? `<img src="${aman(`${dasar}/brand/logo-pbp-email.png`)}" width="108" height="36" alt="PBP" style="display:block;margin:0 auto 8px;border:0;color:${W.emas};font-family:${SERIF};font-size:24px">` : "";

  const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${aman(subjek)}</title></head>
<body style="margin:0;padding:0;background:${W.latar};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${aman(`${judul} ${o.kode} · ${cap.teks} · Total ${rp(b.total)}`)}</div>
${tabel(`<tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;border-collapse:separate;background:${W.kartu};border:1px solid ${W.garis};border-radius:18px;text-align:left">
<tr><td align="center" bgcolor="${W.mocha}" style="padding:22px 20px;border-radius:17px 17px 0 0">${logo}<span style="font-family:${SERIF};font-size:22px;font-weight:bold;color:${W.kartu}">${TOKO}</span></td></tr>
<tr><td style="padding:24px 22px 28px">
${tabel(`<tr><td valign="middle" style="font-family:${SERIF};font-size:${lunas ? 28 : 24}px;line-height:1.2;font-weight:bold;color:${W.mocha}">${judul}</td><td valign="middle" align="right" style="padding-left:10px"><span style="display:inline-block;padding:6px 14px;border-radius:999px;background:${cap.warna};color:#ffffff;font-family:${SANS};font-size:12px;font-weight:bold;white-space:nowrap">${aman(cap.teks)}</span></td></tr>`)}
<p style="margin:16px 0 0;font-family:${SANS};font-size:14px;line-height:1.6;color:${W.mocha};${bungkus}">${aman(sapa)}<br>${aman(pembuka).replace(aman(o.kode), `<span style="white-space:nowrap">${aman(o.kode)}</span>`)}</p>
${tabel(info.map(([k, v]) => `<tr><td valign="top" style="padding:3px 12px 3px 0;font-family:${SANS};font-size:13px;color:${W.muted};white-space:nowrap">${aman(k)}</td><td valign="top" align="right" style="padding:3px 0;font-family:${SANS};font-size:13px;font-weight:bold;color:${W.mocha}">${aman(v)}</td></tr>`).join(""), "margin-top:16px")}
${bagian.map(([j, x]) => eyebrow(j) + tabel(x.map(barisHtml).join(""))).join("\n")}
${tabel(`<tr><td bgcolor="${W.latar}" style="padding:14px 16px;border-radius:12px;font-family:${SANS};font-size:15px;line-height:1.5;font-weight:bold;color:${cap.warna}">${aman(tutup)}</td></tr>`, "margin-top:18px;border-collapse:separate")}
${eyebrow("Dikirim ke")}<p style="margin:0;font-family:${SANS};font-size:14px;line-height:1.6;color:${W.mocha};${bungkus}"><strong>${aman(penerima)}</strong><br>${aman(alamat)}</p>
${lacak || wa ? `<div style="margin-top:28px;text-align:center">${lacak ? tombol(lacak, "Lacak pesanan", true) : ""}${wa ? tombol(wa, "Chat WhatsApp", false) : ""}</div>` : ""}
</td></tr></table>
<p style="max-width:520px;margin:14px auto 0;font-family:${SANS};font-size:12px;line-height:1.6;color:${W.muted};text-align:center">Email ini dikirim otomatis oleh ${TOKO}. Simpan sebagai bukti pembayaran.</p>
</td></tr>`, `background:${W.latar}`)}
</body></html>`;

  // ---------- Versi teks: disusun dari data yang sama dengan HTML ----------
  const teks = [
    `${TOKO} · ${judul} (${cap.teks})`, "",
    sapa, pembuka, "",
    ...info.map(([k, v]) => `${k}: ${v}`),
    ...bagian.flatMap(([j, x]) => ["", `${j}:`, ...x.map((r) => `${r.label}${r.ket ? ` (${r.ket})` : ""}: ${r.nilai}`)]),
    "", tutup,
    "", "Dikirim ke:", penerima, alamat,
    ...(lacak || wa ? [""] : []),
    ...(lacak ? [`Lacak pesanan: ${lacak}`] : []),
    ...(wa ? [`Chat WhatsApp: ${wa}`] : []),
    "", `Email ini dikirim otomatis oleh ${TOKO}. Simpan sebagai bukti pembayaran.`,
  ].join("\n");
  return { subjek, html, teks };
}
