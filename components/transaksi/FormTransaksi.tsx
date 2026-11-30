"use client";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { buatPesanan } from "@/app/(toko)/order/aksi";
import { formatRupiah } from "@/lib/format";
import { biayaMakanSaatKedaluwarsa, hitungDP, simulasiBiayaMakan } from "@/lib/hitung/biaya";
import { KOTA } from "@/lib/hitung/kota";
import { hitungOngkir, kgDibulatkan } from "@/lib/hitung/ongkir";
import type { TipeOrder } from "@/lib/hitung/types";
import type { FormInfo } from "@/lib/repo/transaksi";
import { Baris, Kolom, kelasInput, kelasTeks } from "./Kolom";
import { RingkasUlar } from "./RingkasUlar";
import { TombolLokasi } from "./TombolLokasi";

type Gal = Partial<Record<string, string>>;

/** Langkah 1 Order / PO / Booking (PRD halaman 7–8). Langkah 2 (bayar) ada di halaman lacak setelah pesanan dibuat. */
export function FormTransaksi({ info, tipe }: { info: FormInfo; tipe: TipeOrder }) {
  const router = useRouter();
  const { ular, pengaturan: set, wilayah } = info;
  const [f, setF] = useState({ nama: "", hp: "", email: "", alamat: "", kota: "", kode_pos: "", provinsi: "" });
  const [dp, setDp] = useState<number | null>(tipe === "booking" ? (set.dp_opsi.includes(50) ? 50 : set.dp_opsi[0] ?? null) : null);
  const [setuju, setSetuju] = useState(false);
  const [gal, setGal] = useState<Gal>({});
  const [proses, setProses] = useState(false);
  const [dariLokasi, setDariLokasi] = useState(false);
  const [kotaManual, setKotaManual] = useState(false);
  const ubah = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  const w = wilayah.find((x) => x.provinsi === f.provinsi);
  const daftarKota = KOTA[f.provinsi] ?? null;
  const pakaiPilihan = !!daftarKota && !kotaManual;
  const kg = kgDibulatkan(ular.berat_gram);
  const ongkir = w?.tarif != null ? hitungOngkir(ular.berat_gram, w.tarif) : null;
  const persen = tipe === "po" ? set.po_dp_persen : tipe === "booking" ? dp : null;
  const dpNominal = persen ? hitungDP(ular.harga, persen) : null;
  const bayarSekarang = tipe === "order" ? ular.harga + (ongkir ?? 0) : (dpNominal ?? 0);
  const sim = useMemo(() => simulasiBiayaMakan(set.biaya_makan_mingguan, set.booking_maks_hari), [set]);
  const maksMakan = biayaMakanSaatKedaluwarsa(set.biaya_makan_mingguan, set.booking_maks_hari);
  const sisaHarga = dpNominal !== null ? ular.harga - dpNominal : 0;

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    const g: Gal = {};
    if (!f.nama.trim()) g.nama = "Isi nama lengkap";
    if (!/^(\+?62|0)8\d{7,11}$/.test(f.hp.replace(/[\s\-().]/g, ""))) g.hp = "Nomor HP belum benar. Contoh: 0812 3456 7890";
    if (f.alamat.trim().length < 10) g.alamat = "Alamat lengkap minimal 10 karakter";
    if (!f.kota.trim()) g.kota = "Isi kota/kabupaten";
    if (!/^\d{5}$/.test(f.kode_pos.trim())) g.kode_pos = "Kode pos 5 angka";
    if (!f.provinsi) g.provinsi = "Pilih wilayah pengiriman";
    else if (w?.tarif == null) g.provinsi = "Ongkir wilayah ini belum diatur. Tanyakan via WA.";
    if (tipe === "booking" && !dp) g.dp_persen = "Pilih besar DP";
    if (!setuju) g.setuju = "Centang dulu persetujuannya";
    setGal(g);
    if (Object.keys(g).length) { document.querySelector<HTMLElement>("[role=alert]")?.scrollIntoView({ block: "center" }); return; }
    setProses(true);
    const r = await buatPesanan({ slug: ular.slug, tipe, ...f, dp_persen: dp });
    if (r.ok) { router.push(`/pesanan/${r.kode}?baru=1`); return; }
    setProses(false);
    setGal({ [r.field || "umum"]: r.error });
  }

  const judulTombol = tipe === "booking" ? "Buat booking" : tipe === "po" ? "Buat pesanan PO" : "Buat pesanan";
  const aturan = tipe === "booking"
    ? `Saya paham aturan booking: maksimal ${set.booking_maks_hari} hari sejak DP dikonfirmasi, biaya makan ${formatRupiah(set.biaya_makan_mingguan)} per minggu dibayar saat pelunasan, dan bila lewat batas, DP dikembalikan dipotong biaya makan. Batas bayar DP ${set.tahan_jam} jam dan garansi hidup sesuai aturan toko.`
    : tipe === "po"
      ? `Saya paham aturan PO: bayar DP ${set.po_dp_persen}% sekarang, sisa dan ongkir dibayar saat ular siap lewat link tagihan. Batas bayar DP ${set.tahan_jam} jam.`
      : `Saya paham batas bayar ${set.tahan_jam} jam dan garansi hidup sesuai aturan toko.`;

  return (
    <form id="form-pesan" onSubmit={kirim} noValidate className="grid gap-8 lg:grid-cols-[minmax(0,560px)_1fr] lg:gap-14">
      <div className="flex flex-col gap-5">
        <ol className="flex gap-6 text-[15px]" aria-label="Langkah">
          <li aria-current="step" className="font-medium"><span className="font-display text-xl italic text-mocha-500">1</span> Data</li>
          <li className="text-mocha-700"><span className="font-display text-xl italic">2</span> Pembayaran</li>
        </ol>

        <TombolLokasi onHasil={(h) => {
          const prov = h.provinsi ?? f.provinsi;
          const norm = (x: string) => x.toLowerCase().replace(/\s+/g, " ").trim();
          const cocok = (KOTA[prov] ?? []).find((k) => norm(k) === norm(h.kota));
          setKotaManual(!!h.kota && !cocok);
          setF((s) => ({ ...s, alamat: h.alamat || s.alamat, kota: cocok ?? (h.kota || s.kota), kode_pos: h.kode_pos || s.kode_pos, provinsi: prov }));
          setDariLokasi(true);
        }} />
        {dariLokasi && <p className="-mt-2 rounded-[18px] bg-linen px-4 py-3 text-[13px] text-mocha-900">Cek dulu alamatnya. Lokasi dari GPS sering kurang tepat di level jalan, tambahkan nomor rumah atau patokan.</p>}

        <Kolom label="Nama lengkap" error={gal.nama}><input className={kelasInput(gal.nama)} value={f.nama} onChange={ubah("nama")} autoComplete="name" /></Kolom>
        <Kolom label="Nomor HP (WhatsApp)" error={gal.hp}><input className={kelasInput(gal.hp)} value={f.hp} onChange={ubah("hp")} inputMode="tel" autoComplete="tel" placeholder="08xx atau 62xx" /></Kolom>
        <Kolom label="Email (opsional)" error={gal.email}><input className={kelasInput(gal.email)} value={f.email} onChange={ubah("email")} type="email" autoComplete="email" /></Kolom>
        <Kolom label="Alamat lengkap" error={gal.alamat} hint="Jalan, nomor rumah, RT/RW, patokan."><textarea className={kelasTeks(gal.alamat)} rows={3} value={f.alamat} onChange={ubah("alamat")} autoComplete="street-address" /></Kolom>
        <Kolom label="Wilayah pengiriman" error={gal.provinsi}>
          <select className={kelasInput(gal.provinsi)} value={f.provinsi} onChange={(e) => { setF((s) => ({ ...s, provinsi: e.target.value, kota: "" })); setKotaManual(false); }}>
            <option value="">Pilih provinsi</option>
            {(["jawa", "luar_jawa"] as const).map((p) => (
              <optgroup key={p} label={p === "jawa" ? "Pulau Jawa" : "Luar Pulau Jawa"}>
                {wilayah.filter((x) => x.pulau === p).map((x) => <option key={x.provinsi} value={x.provinsi} disabled={x.tarif === null}>{x.provinsi}{x.tarif === null ? " (tanya ongkir via WA)" : ""}</option>)}
              </optgroup>
            ))}
          </select>
        </Kolom>
        <div className="grid grid-cols-[1fr_112px] gap-3">
          <Kolom label="Kota/kabupaten" error={gal.kota}>
            {pakaiPilihan ? (
              <select className={kelasInput(gal.kota)} value={f.kota} onChange={(e) => { if (e.target.value === "__lain") { setKotaManual(true); setF((s) => ({ ...s, kota: "" })); } else setF((s) => ({ ...s, kota: e.target.value })); }}>
                <option value="">Pilih kota/kabupaten</option>
                {daftarKota!.map((k) => <option key={k} value={k}>{k}</option>)}
                <option value="__lain">Lainnya, ketik sendiri</option>
              </select>
            ) : (
              <input className={kelasInput(gal.kota)} value={f.kota} onChange={ubah("kota")} autoComplete="address-level2" placeholder={f.provinsi ? "Ketik kota/kabupaten" : "Pilih provinsi dulu"} />
            )}
          </Kolom>
          <Kolom label="Kode pos" error={gal.kode_pos}><input className={kelasInput(gal.kode_pos)} value={f.kode_pos} onChange={ubah("kode_pos")} inputMode="numeric" maxLength={5} autoComplete="postal-code" /></Kolom>
        </div>

        {tipe === "booking" && (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-medium">Besar DP (dari harga ular)</legend>
            <div className="flex flex-wrap gap-2">
              {set.dp_opsi.map((p) => (
                <button key={p} type="button" aria-pressed={dp === p} onClick={() => setDp(p)} className={`tombol-tekan h-11 rounded-pil border px-5 text-[15px] ${dp === p ? "border-mocha-900 font-medium text-krem" : "border-sand bg-putih-hangat"}`} style={dp === p ? { background: "var(--g-tombol)" } : undefined}>{p}%</button>
              ))}
            </div>
            {gal.dp_persen && <p role="alert" className="text-[13px] text-bata">{gal.dp_persen}</p>}
            <div className="rounded-[22px] border border-sand bg-putih-hangat p-4">
              <p className="text-sm font-medium">Biaya makan selama booking</p>
              <table className="mt-2 w-full text-[15px]"><tbody>
                {sim.map((s) => <tr key={s.minggu}><td className="py-1 text-mocha-700">Minggu {s.minggu}</td><td className="tabular py-1 text-right">{formatRupiah(s.nominal)}</td></tr>)}
              </tbody></table>
              <p className="mt-2 text-[13px] text-mocha-700">Dihitung sejak DP dikonfirmasi, dibayar saat pelunasan. Contoh pelunasan: sisa harga {formatRupiah(sisaHarga)} + ongkir + biaya makan {formatRupiah(set.biaya_makan_mingguan)}–{formatRupiah(maksMakan)}.</p>
            </div>
          </fieldset>
        )}

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-[1.5]">
            <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} className="mt-0.5 h-[22px] w-[22px] shrink-0 accent-[#553714]" />
            <span>{aturan}</span>
          </label>
          {gal.setuju && <p role="alert" className="mt-2 text-[13px] text-bata">{gal.setuju}</p>}
        </div>
        {gal.umum && <p role="alert" className="rounded-[18px] border border-bata bg-[#FBEDE9] px-4 py-3 text-sm text-bata">{gal.umum}</p>}
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
        <RingkasUlar ular={{ id: ular.id, nama: ular.nama, slug: ular.slug, morph: ular.morph, foto: ular.foto, berat_gram: ular.berat_gram, harga: ular.harga }} tautan={false} />
        <div className="rounded-[22px] border border-sand bg-putih-hangat p-5">
          <h2 className="font-display text-2xl font-semibold">Ringkasan biaya</h2>
          <div className="mt-2 divide-y divide-sand">
            <Baris label="Harga ular" nilai={formatRupiah(ular.harga)} />
            {tipe === "order" && <Baris label="Ongkir" kecil={w?.tarif != null ? `${kg} kg × ${formatRupiah(w.tarif)}` : undefined} nilai={ongkir !== null ? formatRupiah(ongkir) : "Pilih wilayah"} />}
            {tipe !== "order" && <Baris label={tipe === "po" ? `DP PO (${persen}%)` : `DP (${persen ?? "–"}%)`} nilai={dpNominal !== null ? formatRupiah(dpNominal) : "–"} />}
            {tipe !== "order" && <Baris label="Sisa harga, dibayar nanti" nilai={dpNominal !== null ? formatRupiah(sisaHarga) : "–"} />}
            {tipe !== "order" && <Baris label={tipe === "po" ? "Ongkir (dibayar saat pelunasan)" : "Ongkir (estimasi, final saat tagihan)"} kecil={w?.tarif != null ? `${kg} kg × ${formatRupiah(w.tarif)}` : undefined} nilai={ongkir !== null ? formatRupiah(ongkir) : "Pilih wilayah"} />}
            <div className="flex items-baseline justify-between gap-4 pt-3">
              <span className="text-mocha-700">{tipe === "order" ? "Total" : "Bayar sekarang"}</span>
              <span className="tabular font-display text-[28px] font-semibold">{formatRupiah(bayarSekarang)}</span>
            </div>
          </div>
          <button type="submit" disabled={proses} className="tombol-tekan mt-5 hidden w-full items-center justify-center gap-2 rounded-pil px-8 py-[17px] text-base font-medium text-krem disabled:opacity-60 lg:flex" style={{ background: "var(--g-tombol)" }}>
            {proses && <Loader2 size={18} className="animate-spin" aria-hidden />} {judulTombol}
          </button>
        </div>
      </aside>

      {/* bar tempel HP (DESIGN §3.12) */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-sand bg-[rgba(255,253,249,.94)] px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-[18px] lg:hidden">
        <div className="mb-2 flex items-baseline justify-between text-sm"><span className="text-mocha-700">{tipe === "order" ? "Total" : "Bayar sekarang"}</span><span className="tabular text-base font-semibold">{formatRupiah(bayarSekarang)}</span></div>
        <button type="submit" disabled={proses} className="tombol-tekan flex w-full items-center justify-center gap-2 rounded-pil px-8 py-[15px] text-base font-medium text-krem disabled:opacity-60" style={{ background: "var(--g-tombol)" }}>
          {proses && <Loader2 size={18} className="animate-spin" aria-hidden />} {judulTombol}
        </button>
      </div>
    </form>
  );
}
