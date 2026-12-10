"use client";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { buatPesanan, cekKodeDiskon } from "@/app/(toko)/order/aksi";
import { formatRupiah } from "@/lib/format";
import { hitungDP, simulasiBiayaMakan } from "@/lib/hitung/biaya";
import { hitungOngkir, kgDibulatkan } from "@/lib/hitung/ongkir";
import { PULAU } from "@/lib/hitung/pulau";
import type { TipeOrder } from "@/lib/hitung/types";
import type { Profil } from "@/lib/repo/akun-types";
import type { FormInfo } from "@/lib/repo/transaksi";
import { cariProvinsi, muatIndeks, muatKab, norm, type Kab, type Kec } from "@/lib/wilayah-klien";
import { Baris, Kolom, kelasInput, kelasTeks } from "./Kolom";
import { RingkasUlar } from "./RingkasUlar";
import { TombolLokasi } from "./TombolLokasi";

type Gal = Partial<Record<string, string>>;

/** Langkah 1 Order / PO / Booking (PRD halaman 7–8). Langkah 2 (bayar) ada di halaman lacak setelah pesanan dibuat. */
export function FormTransaksi({ info, tipe, awal }: { info: FormInfo; tipe: TipeOrder; awal?: Profil | null }) {
  const router = useRouter();
  const { ular, pengaturan: set, wilayah } = info;
  const [f, setF] = useState({ nama: "", hp: "", email: "", jalan: "", rt: "", rw: "", kecamatan: "", kelurahan: "", kelKode: "", kota: "", kode_pos: "", provinsi: "", ...awal });
  // booking dan PO memilih DP dari opsi yang sama; PO memakai po_dp_persen sebagai pilihan awal
  const [dp, setDp] = useState<number | null>(tipe === "order" ? null : [tipe === "po" ? set.po_dp_persen : 50, 50, set.dp_opsi[0]].find((p) => set.dp_opsi.includes(p)) ?? null);
  const [setuju, setSetuju] = useState(false);
  const [gal, setGal] = useState<Gal>({});
  const [proses, setProses] = useState(false);
  const [dariLokasi, setDariLokasi] = useState(false);
  const [kodeDiskon, setKodeDiskon] = useState("");
  const [diskon, setDiskon] = useState<{ kode: string; potongan: number } | null>(null);
  const [cekDiskonJalan, setCekDiskonJalan] = useState(false);
  const [kotaManual, setKotaManual] = useState(false);
  const ubah = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  const w = wilayah.find((x) => x.provinsi === f.provinsi);
  // wilayah bertingkat: provinsi → kota/kab → kecamatan → kelurahan (data statis per kota, dimuat saat dipilih)
  const [muatKota, setMuatKota] = useState<{ kunci: string; data: Kab[] | null } | null>(null);
  const [muatKec, setMuatKec] = useState<{ kunci: string; data: Kec[] | null } | null>(null);
  useEffect(() => {
    if (!f.provinsi) return;
    let batal = false;
    muatIndeks().then((d) => { if (!batal) setMuatKota({ kunci: f.provinsi, data: cariProvinsi(d, f.provinsi)?.kab ?? null }); }).catch(() => { if (!batal) setMuatKota({ kunci: f.provinsi, data: null }); });
    return () => { batal = true; };
  }, [f.provinsi]);
  const daftarKota = muatKota?.kunci === f.provinsi ? muatKota.data : null;
  const kab = daftarKota?.find((k) => k.n === f.kota);
  const kodeKab = kab?.k ?? "";
  useEffect(() => {
    if (!kodeKab) return;
    let batal = false;
    muatKab(kodeKab).then((d) => { if (!batal) setMuatKec({ kunci: kodeKab, data: d }); }).catch(() => { if (!batal) setMuatKec({ kunci: kodeKab, data: null }); });
    return () => { batal = true; };
  }, [kodeKab]);
  const daftarKec = kodeKab && muatKec?.kunci === kodeKab ? muatKec.data : null;
  // kelurahan dipilih dulu (semua kelurahan di kota itu); kecamatan terisi dari kelurahan yang dipilih
  const semuaKel = useMemo(() => (daftarKec ?? []).flatMap((k) => k.kel.map((x) => ({ k: x.k, n: x.n, kec: k.n }))).sort((a, b) => a.n.localeCompare(b.n, "id")), [daftarKec]);
  const namaKembar = useMemo(() => { const c = new Map<string, number>(); semuaKel.forEach((x) => c.set(x.n, (c.get(x.n) ?? 0) + 1)); return c; }, [semuaKel]);
  // data dari akun tidak membawa kode kelurahan: dicocokkan lewat nama; yang tidak cocok tampil sebagai isian ketik
  const kelDipilih = semuaKel.find((x) => (f.kelKode ? x.k === f.kelKode : x.n === f.kelurahan && x.kec === f.kecamatan));
  const pakaiPilihan = !!daftarKota && !kotaManual && (!f.kota || !!kab);
  const kelPilihan = !!daftarKec && !kotaManual && (!f.kelurahan || !!kelDipilih);
  const kg = kgDibulatkan(ular.berat_gram);
  const ongkir = w?.tarif != null ? hitungOngkir(ular.berat_gram, w.tarif) : null;
  const persen = tipe === "order" ? null : dp;
  const harga = ular.harga - (diskon?.potongan ?? 0);
  const dpNominal = persen ? hitungDP(harga, persen) : null;
  const bayarSekarang = tipe === "order" ? harga + (ongkir ?? 0) : (dpNominal ?? 0);
  const sim = useMemo(() => simulasiBiayaMakan(set.biaya_makan_mingguan), [set]);
  const maksMakan = sim[sim.length - 1].nominal;
  const sisaHarga = dpNominal !== null ? harga - dpNominal : 0;

  async function pakaiKode() {
    if (!kodeDiskon.trim() || cekDiskonJalan) return;
    setCekDiskonJalan(true);
    const r = await cekKodeDiskon(ular.slug, kodeDiskon);
    setCekDiskonJalan(false);
    setDiskon(r.ok ? { kode: r.kode, potongan: r.potongan } : null);
    setGal((g) => ({ ...g, kode_diskon: r.ok ? undefined : r.error }));
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    const g: Gal = {};
    if (!f.nama.trim()) g.nama = "Isi nama lengkap";
    if (!/^(\+?62|0)8\d{7,11}$/.test(f.hp.replace(/[\s\-().]/g, ""))) g.hp = "Nomor HP belum benar. Contoh: 0812 3456 7890";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) g.email = "Isi email yang benar";
    if (f.jalan.trim().length < 5) g.jalan = "Isi nama jalan dan nomor rumah";
    if (!/^\d{1,3}$/.test(f.rt.trim())) g.rt = "RT angka";
    if (!/^\d{1,3}$/.test(f.rw.trim())) g.rw = "RW angka";
    if (!f.kota.trim()) g.kota = "Isi kota/kabupaten";
    if (f.kelurahan.trim().length < 2) g.kelurahan = "Pilih kelurahan/desa";
    if (f.kecamatan.trim().length < 2) g.kecamatan = "Kecamatan terisi setelah memilih kelurahan";
    if (!/^\d{5}$/.test(f.kode_pos.trim())) g.kode_pos = "Kode pos 5 angka";
    if (!f.provinsi) g.provinsi = "Pilih wilayah pengiriman";
    else if (w?.tarif == null) g.provinsi = "Ongkir wilayah ini belum diatur. Tanyakan via WA.";
    if (tipe !== "order" && !dp) g.dp_persen = "Pilih besar DP";
    if (!setuju) g.setuju = "Centang dulu persetujuannya";
    setGal(g);
    if (Object.keys(g).length) { document.querySelector<HTMLElement>("[role=alert]")?.scrollIntoView({ block: "center" }); return; }
    setProses(true);
    const { kelKode: _kk, ...kirimF } = f; // eslint-disable-line @typescript-eslint/no-unused-vars
    const r = await buatPesanan({ slug: ular.slug, tipe, ...kirimF, dp_persen: dp, kode_diskon: kodeDiskon.trim() || null });
    if (r.ok) { router.push(`/pesanan/${r.kode}?baru=1`); return; }
    setProses(false);
    if (r.field === "kode_diskon") setDiskon(null);
    setGal({ [r.field || "umum"]: r.error });
  }

  const judulTombol = tipe === "booking" ? "Buat booking" : tipe === "po" ? "Buat pesanan PO" : "Buat pesanan";
  const aturan = tipe === "booking"
    ? `Saya paham aturan booking: maksimal ${set.booking_maks_hari} hari sejak DP dikonfirmasi, biaya makan ${formatRupiah(set.biaya_makan_mingguan)} per minggu makan yang dikirim fotonya (maksimal ${sim.length}) dibayar saat pelunasan. Bila lewat batas atau booking dibatalkan, DP hangus dan tidak dikembalikan. Batas bayar DP ${set.tahan_jam} jam, dan garansi mengikuti Peraturan Garansi di halaman FAQ.`
    : tipe === "po"
      ? `Saya paham aturan PO: bayar DP ${dp ?? "–"}% sekarang, sisa dan ongkir dibayar saat ular siap lewat link tagihan. Batas bayar DP ${set.tahan_jam} jam.`
      : `Saya paham batas bayar ${set.tahan_jam} jam, dan garansi mengikuti Peraturan Garansi di halaman FAQ.`;

  return (
    <form id="form-pesan" onSubmit={kirim} noValidate className="grid gap-8 lg:grid-cols-[minmax(0,560px)_1fr] lg:gap-14">
      <div className="flex flex-col gap-5">
        <ol className="flex gap-6 text-[15px]" aria-label="Langkah">
          <li aria-current="step" className="font-medium"><span className="font-display text-xl italic text-mocha-500">1</span> Data</li>
          <li className="text-mocha-700"><span className="font-display text-xl italic">2</span> Pembayaran</li>
        </ol>

        {awal && <p className="rounded-[18px] bg-linen px-4 py-3 text-[13px] text-mocha-900">Data diisi otomatis dari akunmu. Ubah di sini bila ada yang berbeda, perubahan ikut tersimpan.</p>}

        <TombolLokasi onHasil={async (h) => {
          const prov = h.provinsi ?? f.provinsi;
          let cocok: string | undefined;
          try { cocok = cariProvinsi(await muatIndeks(), prov)?.kab.find((k) => norm(k.n) === norm(h.kota))?.n; } catch { /* data wilayah tidak termuat: isi manual */ }
          setKotaManual(!!h.kota && !cocok);
          setF((s) => ({ ...s, jalan: h.alamat || s.jalan, kota: cocok ?? (h.kota || s.kota), kecamatan: "", kelurahan: "", kelKode: "", kode_pos: h.kode_pos || s.kode_pos, provinsi: prov }));
          setDariLokasi(true);
        }} />
        {dariLokasi && <p className="-mt-2 rounded-[18px] bg-linen px-4 py-3 text-[13px] text-mocha-900">Cek dulu alamatnya. Lokasi dari GPS sering kurang tepat di level jalan, tambahkan nomor rumah atau patokan.</p>}

        <Kolom label="Nama lengkap" error={gal.nama}><input className={kelasInput(gal.nama)} value={f.nama} onChange={ubah("nama")} autoComplete="name" /></Kolom>
        <Kolom label="Nomor HP (WhatsApp)" error={gal.hp}><input className={kelasInput(gal.hp)} value={f.hp} onChange={ubah("hp")} inputMode="tel" autoComplete="tel" placeholder="08xx atau 62xx" /></Kolom>
        <Kolom label="Email" error={gal.email} hint="Dipakai untuk akun dan nota pesananmu"><input className={kelasInput(gal.email)} value={f.email} onChange={ubah("email")} type="email" autoComplete="email" /></Kolom>
        <Kolom label="Wilayah pengiriman" error={gal.provinsi}>
          <select className={kelasInput(gal.provinsi)} value={f.provinsi} onChange={(e) => { setF((s) => ({ ...s, provinsi: e.target.value, kota: "", kecamatan: "", kelurahan: "", kelKode: "" })); setKotaManual(false); }}>
            <option value="">Pilih provinsi</option>
            {PULAU.map((p) => (
              <optgroup key={p.kunci} label={p.label}>
                {wilayah.filter((x) => x.pulau === p.kunci).map((x) => <option key={x.provinsi} value={x.provinsi} disabled={x.tarif === null}>{x.provinsi}{x.tarif === null ? " (tanya ongkir via WA)" : ""}</option>)}
              </optgroup>
            ))}
          </select>
        </Kolom>
        <Kolom label="Kota/kabupaten" error={gal.kota}>
          {pakaiPilihan ? (
            <select className={kelasInput(gal.kota)} value={f.kota} onChange={(e) => { if (e.target.value === "__lain") { setKotaManual(true); setF((s) => ({ ...s, kota: "", kecamatan: "", kelurahan: "", kelKode: "" })); } else setF((s) => ({ ...s, kota: e.target.value, kecamatan: "", kelurahan: "", kelKode: "" })); }}>
              <option value="">Pilih kota/kabupaten</option>
              {daftarKota!.map((k) => <option key={k.k} value={k.n}>{k.n}</option>)}
              <option value="__lain">Lainnya, ketik sendiri</option>
            </select>
          ) : (
            <input className={kelasInput(gal.kota)} value={f.kota} onChange={ubah("kota")} autoComplete="address-level2" placeholder={f.provinsi ? "Ketik kota/kabupaten" : "Pilih provinsi dulu"} />
          )}
        </Kolom>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Kolom label="Kelurahan/desa" error={gal.kelurahan}>
            {kelPilihan ? (
              <select className={kelasInput(gal.kelurahan)} value={kelDipilih?.k ?? ""} onChange={(e) => { const x = semuaKel.find((y) => y.k === e.target.value); setF((s) => ({ ...s, kelKode: x?.k ?? "", kelurahan: x?.n ?? "", kecamatan: x?.kec ?? "" })); }}>
                <option value="">Pilih kelurahan/desa</option>
                {semuaKel.map((x) => <option key={x.k} value={x.k}>{x.n}{(namaKembar.get(x.n) ?? 0) > 1 ? ` (Kec. ${x.kec})` : ""}</option>)}
              </select>
            ) : (
              <input className={kelasInput(gal.kelurahan)} value={f.kelurahan} onChange={ubah("kelurahan")} placeholder={kab ? "Memuat kelurahan…" : "Pilih kota dulu"} disabled={!f.kota && !kotaManual} />
            )}
          </Kolom>
          <Kolom label="Kecamatan" error={gal.kecamatan}>
            {kelPilihan ? (
              <select className={kelasInput(gal.kecamatan)} value={f.kecamatan} onChange={ubah("kecamatan")} disabled={!kelDipilih}>
                {kelDipilih ? <option value={kelDipilih.kec}>{kelDipilih.kec}</option> : <option value="">Terisi sesuai kelurahan</option>}
              </select>
            ) : (
              <input className={kelasInput(gal.kecamatan)} value={f.kecamatan} onChange={ubah("kecamatan")} placeholder="Ketik kecamatan" />
            )}
          </Kolom>
        </div>
        <Kolom label="Jalan, nomor rumah, patokan" error={gal.jalan}><textarea className={kelasTeks(gal.jalan)} rows={2} value={f.jalan} onChange={ubah("jalan")} autoComplete="street-address" /></Kolom>
        <div className="grid grid-cols-3 gap-3">
          <Kolom label="RT" error={gal.rt}><input className={kelasInput(gal.rt)} value={f.rt} onChange={(e) => setF((s) => ({ ...s, rt: e.target.value.replace(/\D/g, "").slice(0, 3) }))} inputMode="numeric" /></Kolom>
          <Kolom label="RW" error={gal.rw}><input className={kelasInput(gal.rw)} value={f.rw} onChange={(e) => setF((s) => ({ ...s, rw: e.target.value.replace(/\D/g, "").slice(0, 3) }))} inputMode="numeric" /></Kolom>
          <Kolom label="Kode pos" error={gal.kode_pos}><input className={kelasInput(gal.kode_pos)} value={f.kode_pos} onChange={ubah("kode_pos")} inputMode="numeric" maxLength={5} autoComplete="postal-code" /></Kolom>
        </div>

        {tipe === "po" && ular.po_estimasi && (
          <div className="rounded-[22px] border border-sand bg-putih-hangat p-4">
            <p className="text-[13px] text-mocha-700">Estimasi tersedia</p>
            <p className="mt-0.5 text-lg font-semibold">{ular.po_estimasi}</p>
            <p className="mt-1 text-[13px] text-mocha-700">Perkiraan tanggal ular siap. Pelunasan dan ongkir dibayar saat itu.</p>
          </div>
        )}

        {tipe !== "order" && (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-medium">Besar DP (dari harga ular)</legend>
            <div className="flex flex-wrap gap-2">
              {set.dp_opsi.map((p) => (
                <button key={p} type="button" aria-pressed={dp === p} onClick={() => setDp(p)} className={`tombol-tekan h-11 rounded-pil border px-5 text-[15px] ${dp === p ? "border-mocha-900 font-medium text-krem" : "border-sand bg-putih-hangat"}`} style={dp === p ? { background: "var(--g-tombol)" } : undefined}>{p}%</button>
              ))}
            </div>
            {gal.dp_persen && <p role="alert" className="text-[13px] text-bata">{gal.dp_persen}</p>}
            {tipe === "booking" && <div className="rounded-[22px] border border-sand bg-putih-hangat p-4">
              <p className="text-sm font-medium">Biaya makan selama booking</p>
              <table className="mt-2 w-full text-[15px]"><tbody>
                {sim.map((s) => <tr key={s.minggu}><td className="py-1 text-mocha-700">{s.minggu} minggu makan</td><td className="tabular py-1 text-right">{formatRupiah(s.nominal)}</td></tr>)}
              </tbody></table>
              <p className="mt-2 text-[13px] text-mocha-700">Setiap kali ular diberi makan, kami kirim fotonya ke akunmu dan dihitung 1 minggu. Tanpa foto tidak ditagih. Dibayar saat pelunasan: sisa harga {formatRupiah(sisaHarga)} + ongkir + biaya makan (Rp0 sampai {formatRupiah(maksMakan)}).</p>
            </div>}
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
            {diskon && <Baris label={`Diskon ${diskon.kode}`} nilai={`−${formatRupiah(diskon.potongan)}`} />}
            {tipe === "order" && <Baris label="Ongkir" kecil={w?.tarif != null ? `${kg} kg × ${formatRupiah(w.tarif)}` : undefined} nilai={ongkir !== null ? formatRupiah(ongkir) : "Pilih wilayah"} />}
            {tipe !== "order" && <Baris label={tipe === "po" ? `DP PO (${persen}%)` : `DP (${persen ?? "–"}%)`} nilai={dpNominal !== null ? formatRupiah(dpNominal) : "–"} />}
            {tipe !== "order" && <Baris label="Sisa harga, dibayar nanti" nilai={dpNominal !== null ? formatRupiah(sisaHarga) : "–"} />}
            {tipe !== "order" && <Baris label={tipe === "po" ? "Ongkir (dibayar saat pelunasan)" : "Ongkir (estimasi, final saat tagihan)"} kecil={w?.tarif != null ? `${kg} kg × ${formatRupiah(w.tarif)}` : undefined} nilai={ongkir !== null ? formatRupiah(ongkir) : "Pilih wilayah"} />}
            <div className="flex items-baseline justify-between gap-4 pt-3">
              <span className="text-mocha-700">{tipe === "order" ? "Total" : "Bayar sekarang"}</span>
              <span className="tabular text-[28px] font-semibold">{formatRupiah(bayarSekarang)}</span>
            </div>
          </div>
          <div className="mt-5">
            <label htmlFor="kode-diskon" className="text-[13px] font-medium">Kode diskon <span className="font-normal text-mocha-700">(kalau ada)</span></label>
            <div className="mt-1.5 flex max-w-[300px] gap-2">
              <input id="kode-diskon" className={`h-10 w-full min-w-0 flex-1 rounded-pil border bg-putih-hangat px-4 text-[14px] uppercase text-mocha-900 ${gal.kode_diskon ? "border-bata" : "border-sand"}`} value={kodeDiskon} maxLength={20} autoComplete="off" autoCapitalize="characters"
                onChange={(e) => { setKodeDiskon(e.target.value.toUpperCase()); setDiskon(null); setGal((g) => ({ ...g, kode_diskon: undefined })); }}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); pakaiKode(); } }} />
              <button type="button" onClick={pakaiKode} disabled={!kodeDiskon.trim() || cekDiskonJalan} className="tombol-tekan h-10 shrink-0 rounded-pil border border-mocha-900 px-4 text-[13px] font-medium disabled:opacity-50">{cekDiskonJalan ? "Cek…" : "Pakai"}</button>
            </div>
            {gal.kode_diskon && <p role="alert" className="mt-1.5 text-[13px] text-bata">{gal.kode_diskon}</p>}
            {diskon && <p role="status" className="mt-1.5 text-[13px] text-mocha-700">Kode dipakai, hemat {formatRupiah(diskon.potongan)}.</p>}
          </div>
          <button type="submit" disabled={proses} className="tombol-tekan mt-5 flex w-full items-center justify-center gap-2 rounded-pil px-8 py-3 text-[15px] lg:py-[17px] lg:text-base font-medium text-krem disabled:opacity-60" style={{ background: "var(--g-tombol)" }}>
            {proses && <Loader2 size={18} className="animate-spin" aria-hidden />} {judulTombol}
          </button>
        </div>
      </aside>
    </form>
  );
}
