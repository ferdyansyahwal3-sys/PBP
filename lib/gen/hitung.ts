/**
 * Mesin hitung kalkulator gen (PRD §5.8). Murni (tanpa I/O) supaya bisa diuji dan jalan di klien.
 *
 * Cara kerja, per LOKUS (bukan per gen):
 *  1. Tiap pilihan induk (gen + bentuk) diubah jadi alel. Gen dalam satu kompleks alel berbagi satu lokus,
 *     jadi satu ular hanya boleh membawa dua alel per lokus (mis. Lesser + Mojave = genotipe Lesser/Mojave).
 *  2. Induk → sebaran genotipe per lokus (pos het = campuran dengan peluang).
 *  3. Anak per lokus = Punnett biasa (tiap induk menyumbang satu alel, peluang sama).
 *  4. Genotipe anak diberi nama: aturan pasangan (pairing_rules) menang; selain itu dari tipe pewarisan gen.
 *  5. Peluang antar-lokus dikalikan, lalu digabung bila namanya sama.
 * Gen dengan tipe pewarisan "tidak diketahui" TIDAK dihitung (tidak ditebak) dan dilaporkan di `tidakDihitung`.
 */
import type {
  AturanPasangan, BarisAnak, Bentuk, DataGen, GalatHitung, Gen, HasilHitung, Pilihan, Risiko, TokenAnak,
} from "./tipe";

const NORMAL = "+";
const MAKS_LOKUS = 10;

export const adaKodominan = (g: Gen) => g.tipe === "codominant" || g.tipe === "incomplete-dominant";

/** Bentuk yang boleh dipilih untuk satu gen (PRD §4.2 no. 4). */
export function bentukTersedia(g: Gen): Bentuk[] {
  if (g.tipe === "recessive") return ["visual", "het", "pos66", "pos50"];
  if (adaKodominan(g)) return ["visual", "super"];
  return ["visual"];
}

export const LABEL_BENTUK: Record<Bentuk, string> = {
  visual: "Visual",
  super: "Super",
  het: "Het",
  pos66: "Pos het 66%",
  pos50: "Pos het 50%",
};

/** Label Indonesia untuk tipe pewarisan. */
export function labelTipe(g: Gen): string {
  switch (g.tipe) {
    case "recessive": return "Resesif";
    case "dominant": return "Dominan";
    case "codominant": return "Ko-dominan";
    case "incomplete-dominant": return "Ko-dominan";
    case "other": return "Tipe khusus";
    default: return "Tipe belum diketahui";
  }
}

export function formatPeluang(p: number): string {
  const pct = p * 100;
  if (pct < 0.005) return "<0,01%";
  const bulat = Math.round(pct * 100) / 100;
  return `${bulat.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`;
}

export interface Indeks {
  gen: Map<string, Gen>;
  aturan: Map<string, AturanPasangan>;
}

const kunciPasang = (a: string, b: string) => [a, b].sort().join("|");

export function bangunIndeks(data: DataGen): Indeks {
  const gen = new Map(data.genes.map((g) => [g.nama, g]));
  const kanon = (n: string) => gen.get(n)?.samaDengan ?? n;
  const aturan = new Map<string, AturanPasangan>();
  for (const r of data.aturan) aturan.set(kunciPasang(kanon(r.a), kanon(r.b)), r);
  return { gen, aturan };
}

/** Gen yang dipakai untuk hitungan (Butter → Lesser). */
const resmi = (idx: Indeks, nama: string): Gen | undefined => {
  const g = idx.gen.get(nama);
  return g?.samaDengan ? idx.gen.get(g.samaDengan) ?? g : g;
};

interface Hasil { alel: string[]; p: number }

function alelDariPilihan(g: Gen, bentuk: Bentuk): Hasil[] | string {
  const n = g.nama;
  if (!bentukTersedia(g).includes(bentuk)) return `${g.nama}: bentuk "${LABEL_BENTUK[bentuk]}" tidak berlaku untuk gen ${labelTipe(g).toLowerCase()}.`;
  if (g.tipe === "recessive") {
    if (bentuk === "visual") return [{ alel: [n, n], p: 1 }];
    if (bentuk === "het") return [{ alel: [n], p: 1 }];
    const p = bentuk === "pos66" ? 2 / 3 : 0.5;
    return [{ alel: [n], p }, { alel: [], p: 1 - p }];
  }
  if (bentuk === "super") return [{ alel: [n, n], p: 1 }];
  return [{ alel: [n], p: 1 }];
}

interface Genotip { a: string; b: string; p: number }

function sebaranInduk(idx: Indeks, lokus: string, pil: { g: Gen; bentuk: Bentuk }[], induk: string): Genotip[] | string {
  let kombinasi: Hasil[] = [{ alel: [], p: 1 }];
  for (const { g, bentuk } of pil) {
    const o = alelDariPilihan(g, bentuk);
    if (typeof o === "string") return o;
    kombinasi = kombinasi.flatMap((k) => o.map((x) => ({ alel: [...k.alel, ...x.alel], p: k.p * x.p })));
  }
  const peta = new Map<string, Genotip>();
  for (const k of kombinasi) {
    if (k.alel.length > 2) {
      const nama = pil.map((x) => `${x.g.nama} (${LABEL_BENTUK[x.bentuk].toLowerCase()})`).join(" + ");
      return `Induk ${induk}: ${nama} memakai lokus yang sama${lokus !== pil[0].g.nama ? ` (${lokus})` : ""}. Satu ular hanya punya dua alel per lokus, jadi kombinasi ini tidak mungkin.`;
    }
    const [a, b] = [...k.alel, ...Array(2 - k.alel.length).fill(NORMAL)].sort() as [string, string];
    const key = `${a}|${b}`;
    const lama = peta.get(key);
    if (lama) lama.p += k.p; else peta.set(key, { a, b, p: k.p });
  }
  return [...peta.values()];
}

interface Anak { tokens: TokenAnak[]; p: number; risiko: (Risiko & { sebab: string })[]; belumPasti: string[] }

/** Nama + risiko untuk satu genotipe anak di satu lokus. */
function namaGenotip(idx: Indeks, x: string, y: string): { tokens: TokenAnak[]; risiko: (Risiko & { sebab: string })[]; belumPasti: string[] } {
  const kosong = { tokens: [], risiko: [], belumPasti: [] as string[] };
  if (x === NORMAL && y === NORMAL) return kosong;
  const aturan = x === NORMAL || y === NORMAL ? undefined : idx.aturan.get(kunciPasang(x, y));
  const A = idx.gen.get(x === NORMAL ? y : x)!;
  const ada = (r?: AturanPasangan) => r?.risiko ?? null;

  let nama: string;
  let jenis: TokenAnak["jenis"] = "tampak";
  const belumPasti: string[] = [];
  let risiko: Risiko | null = null;

  if (aturan) {
    risiko = ada(aturan);
    nama = aturan.nama ?? "";
  } else nama = "";

  if (!nama) {
    if (x === NORMAL || y === NORMAL) {
      if (A.tipe === "recessive") { nama = `het ${A.nama}`; jenis = "het"; } else nama = A.nama;
    } else if (x === y) {
      if (A.tipe === "recessive") nama = A.nama;
      else if (adaKodominan(A)) {
        nama = A.superNama ?? `Super ${A.nama}`;
        if (!A.superNama) belumPasti.push(`Bentuk super ${A.nama}: nama dan efeknya belum tercatat di data.`);
        else if (A.superBelumPasti) belumPasti.push(`${A.superNama}: ${A.superCatatan ?? "sumber saling bertentangan"}.`);
      } else if (A.superSamaVisual) nama = A.nama;
      else { nama = `${A.nama} homozigot`; belumPasti.push(`${A.nama} homozigot: tampilannya belum tercatat di data.`); }
    } else {
      const B = idx.gen.get(y)!;
      nama = `${A.nama}/${B.nama}`;
      belumPasti.push(`${A.nama}/${B.nama}${A.kompleks ? ` (${A.kompleks})` : ""}: kombinasi alel ini belum tercatat di data, tampilan akhirnya belum pasti.`);
    }
  } else if (aturan?.catatan && aturan.nama && /diduga|belum|konflik/i.test(aturan.catatan)) belumPasti.push(`${aturan.nama}: ${aturan.catatan}`);

  // letal homozigot dari data gen, bila aturan tidak menyebutnya
  if (!risiko && x === y && x !== NORMAL && A.lethal === true && adaKodominan(A)) {
    risiko = { tingkat: "letal", efek: `Bentuk super ${A.nama} bersifat letal`, belumPasti: false, sumber: A.sumber };
  }
  const sebab = nama;
  return {
    tokens: [{ teks: nama, jenis, gen: A.nama }],
    risiko: risiko ? [{ ...risiko, sebab }] : [],
    belumPasti,
  };
}

const urutNama = (a: string, b: string) => a.localeCompare(b, "id");

function namaDetail(tokens: TokenAnak[]): string {
  const tampak = tokens.filter((t) => t.jenis === "tampak").map((t) => t.teks).sort(urutNama);
  const het = tokens.filter((t) => t.jenis === "het").map((t) => t.gen).sort(urutNama);
  if (!tampak.length && !het.length) return "Normal";
  return [...tampak, ...(het.length ? [`het ${het.join(", ")}`] : [])].join(" ");
}

function pctPosHet(p: number): number {
  return Math.abs(p - 2 / 3) < 1e-6 ? 66 : Math.round(p * 100);
}

export function hitungAnak(data: DataGen, jantan: Pilihan[], betina: Pilihan[]): HasilHitung | GalatHitung {
  const idx = bangunIndeks(data);
  const tidakDihitung: HasilHitung["tidakDihitung"] = [];
  const induk = { jantan, betina } as const;
  const dipakai: Record<"jantan" | "betina", { g: Gen; bentuk: Bentuk }[]> = { jantan: [], betina: [] };

  for (const k of ["jantan", "betina"] as const) {
    const lihat = new Set<string>();
    for (const p of induk[k]) {
      const g = resmi(idx, p.gen);
      if (!g) return { ok: false, pesan: `Gen "${p.gen}" tidak ada di data.` };
      if (lihat.has(g.nama)) return { ok: false, pesan: `Induk ${k}: ${g.nama} dipilih dua kali.` };
      lihat.add(g.nama);
      if (!g.tipePasti) {
        tidakDihitung.push({ gen: p.gen, induk: k, alasan: g.tipe === "other" ? "pola pewarisannya khusus dan belum jelas di data" : "tipe pewarisannya belum diketahui di data" });
        continue;
      }
      dipakai[k].push({ g, bentuk: p.bentuk });
    }
  }
  if (!dipakai.jantan.length && !dipakai.betina.length && tidakDihitung.length) {
    return { ok: false, pesan: "Semua gen yang dipilih belum punya data pewarisan, jadi peluangnya tidak bisa dihitung tanpa menebak." };
  }

  const lokus = [...new Set([...dipakai.jantan, ...dipakai.betina].map((x) => x.g.lokus))];
  if (lokus.length > MAKS_LOKUS) return { ok: false, pesan: `Terlalu banyak gen berbeda (${lokus.length} lokus, maksimal ${MAKS_LOKUS}). Kurangi gen yang dipilih.` };

  let semua: Anak[] = [{ tokens: [], p: 1, risiko: [], belumPasti: [] }];
  for (const lk of lokus) {
    const sb: Genotip[][] = [];
    for (const k of ["jantan", "betina"] as const) {
      const pil = dipakai[k].filter((x) => x.g.lokus === lk);
      const s = pil.length ? sebaranInduk(idx, lk, pil, k) : ([{ a: NORMAL, b: NORMAL, p: 1 }] as Genotip[]);
      if (typeof s === "string") return { ok: false, pesan: s };
      sb.push(s);
    }
    const anakLokus = new Map<string, number>();
    for (const g1 of sb[0]) for (const g2 of sb[1]) for (const x of [g1.a, g1.b]) for (const y of [g2.a, g2.b]) {
      const key = [x, y].sort().join("|");
      anakLokus.set(key, (anakLokus.get(key) ?? 0) + g1.p * g2.p * 0.25);
    }
    const diberi = [...anakLokus].map(([key, p]) => { const [x, y] = key.split("|"); return { ...namaGenotip(idx, x, y), p }; });
    semua = semua.flatMap((s) => diberi.map((d) => ({
      tokens: [...s.tokens, ...d.tokens], p: s.p * d.p, risiko: [...s.risiko, ...d.risiko], belumPasti: [...s.belumPasti, ...d.belumPasti],
    })));
  }

  // gabung berdasarkan nama detail
  const detailPeta = new Map<string, Anak>();
  for (const a of semua) {
    const nama = namaDetail(a.tokens);
    const lama = detailPeta.get(nama);
    if (lama) lama.p += a.p; else detailPeta.set(nama, { ...a, tokens: [...a.tokens] });
  }
  const sorot = (a: BarisAnak, b: BarisAnak) => b.peluang - a.peluang || urutNama(a.nama, b.nama);
  const detail: BarisAnak[] = [...detailPeta].map(([nama, a]) => ({ nama, peluang: a.p, risiko: a.risiko, belumPasti: [...new Set(a.belumPasti)] })).sort(sorot);

  // tampilan luar: het & normal digabung, het dinyatakan sebagai persen "pos het"
  const luar = new Map<string, { tampak: string; p: number; het: Map<string, number>; risiko: Anak["risiko"]; belumPasti: string[] }>();
  for (const a of detailPeta.values()) {
    const tampak = a.tokens.filter((t) => t.jenis === "tampak").map((t) => t.teks).sort(urutNama).join(" ");
    let g = luar.get(tampak);
    if (!g) { g = { tampak, p: 0, het: new Map(), risiko: a.risiko, belumPasti: [] }; luar.set(tampak, g); }
    g.p += a.p;
    g.belumPasti.push(...a.belumPasti);
    for (const t of a.tokens) if (t.jenis === "het") g.het.set(t.gen, (g.het.get(t.gen) ?? 0) + a.p);
  }
  const tampilan: BarisAnak[] = [...luar.values()].map((g) => {
    const hets = [...g.het].sort((a, b) => urutNama(a[0], b[0])).map(([gen, p]) => {
      const f = p / g.p;
      return f > 1 - 1e-9 ? `het ${gen}` : `${pctPosHet(f)}% pos het ${gen}`;
    });
    const nama = [g.tampak, hets.join(", ")].filter(Boolean).join(" ") || "Normal";
    return { nama, peluang: g.p, risiko: g.risiko, belumPasti: [...new Set(g.belumPasti)] };
  }).sort(sorot);

  const peluangLetal = detail.filter((d) => d.risiko.some((r) => r.tingkat === "letal")).reduce((s, d) => s + d.peluang, 0);
  return { ok: true, detail, tampilan, tidakDihitung, peluangLetal };
}
