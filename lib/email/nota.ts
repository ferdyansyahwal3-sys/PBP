/** Isi email nota/invoice. Murni (tanpa server/env) supaya bisa diuji dengan node --test. */
import type { DetailAdmin } from "../repo/transaksi-types";

export interface Nota { subjek: string; html: string; teks: string }

const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;
const aman = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const tanggal = (iso: string) => new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
const JENIS = { penuh: "Pembayaran penuh", dp: "DP", pelunasan: "Pelunasan" } as const;
const TIPE = { order: "Order", booking: "Booking", po: "Pre-order" } as const;

export function buatNota(d: DetailAdmin, situs: string): Nota {
  const { order: o, biaya: b } = d;
  const ongkirTambahan = d.tambahan.filter((t) => t.status === "acc");
  const lunas = b.sisa === 0;
  const subjek = `${lunas ? "Invoice lunas" : "Nota pembayaran"} ${o.kode} · Presiden Ball Phyton`;
  const rincian: [string, string][] = [
    [`Harga ${d.ular?.nama ?? "ular"}`, rp(b.harga)],
    ["Ongkir", rp(b.ongkir)],
    ...(b.biayaMakan ? [["Biaya makan", rp(b.biayaMakan)] as [string, string]] : []),
    ["Total", rp(b.total)],
  ];
  const bayar: [string, string][] = d.payments
    .filter((p) => p.status === "acc")
    .map((p) => [`${JENIS[p.jenis]} · ${tanggal(p.dikonfirmasi_pada ?? p.dibuat_pada)}`, rp(p.nominal)]);
  const tambahan: [string, string][] = ongkirTambahan.map((t) => [`Ongkir tambahan (${t.catatan})`, rp(t.nominal)]);
  const lacak = situs ? `${situs.replace(/\/$/, "")}/pesanan/${o.kode}` : null;
  const kepala = `Halo ${o.nama}, ini ${lunas ? "invoice" : "nota"} untuk ${TIPE[o.tipe].toLowerCase()} ${o.kode}.`;
  const tutup = lunas ? "Pembayaran sudah lunas. Terima kasih." : `Sisa yang belum dibayar: ${rp(b.sisa)}.`;

  const blok = (judul: string, baris: [string, string][]) =>
    baris.length
      ? `<h2 style="margin:24px 0 8px;font-size:15px">${judul}</h2><table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px">${baris
          .map(([k, v]) => `<tr><td style="padding:7px 0;border-bottom:1px solid #eadfce">${aman(k)}</td><td align="right" style="padding:7px 0;border-bottom:1px solid #eadfce;white-space:nowrap">${v}</td></tr>`)
          .join("")}</table>`
      : "";
  const html = `<!doctype html><html lang="id"><body style="margin:0;background:#f7f1e8;color:#3a2a1c;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:520px;margin:0 auto;padding:24px"><div style="background:#fffdf9;border-radius:16px;padding:24px">
<p style="margin:0;font-size:20px;font-weight:bold">Presiden Ball Phyton</p>
<p style="font-size:14px;line-height:1.6">${aman(kepala)}</p>
<p style="font-size:13px;color:#7a6450">Dipesan ${tanggal(o.dibuat_pada)} · Status: ${aman(d.label)}</p>
${blok("Rincian", rincian)}${blok("Sudah dibayar", bayar)}${blok("Di luar total", tambahan)}
<p style="font-size:15px;font-weight:bold">${aman(tutup)}</p>
<p style="font-size:13px;line-height:1.6">Dikirim ke: ${aman([o.alamat, o.kota, o.wilayah_kunci, o.kode_pos].filter(Boolean).join(", "))}</p>
${lacak ? `<p><a href="${aman(lacak)}" style="display:inline-block;background:#4a3220;color:#fffdf9;text-decoration:none;border-radius:999px;padding:12px 24px;font-size:14px">Lacak pesanan</a></p>` : ""}
</div></div></body></html>`;

  const teks = [
    kepala, "",
    ...rincian.map(([k, v]) => `${k}: ${v}`),
    ...(bayar.length ? ["", "Sudah dibayar:", ...bayar.map(([k, v]) => `${k}: ${v}`)] : []),
    ...tambahan.map(([k, v]) => `${k}: ${v}`),
    "", tutup,
    ...(lacak ? ["", `Lacak pesanan: ${lacak}`] : []),
  ].join("\n");
  return { subjek, html, teks };
}
