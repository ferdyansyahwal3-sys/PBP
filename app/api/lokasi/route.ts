import { NextResponse } from "next/server";
import { cocokProvinsi, cocokProvinsiIso } from "@/lib/hitung/wilayah";
import { batasi, ipKlien } from "@/lib/repo/ratelimit";
import { repoPengaturan } from "@/lib/repo/pengaturan";

export const runtime = "nodejs";

/**
 * Reverse geocoding untuk "Pakai lokasi saya" (PRD §5.10). Koordinat TIDAK disimpan dan TIDAK dicatat di log;
 * hasil dicache singkat per koordinat yang dibulatkan. Penyedia: env GEOCODER=nominatim (default) | google.
 * Nominatim: dipanggil dari server, User-Agent jelas, maks 1 permintaan/detik, tanpa autocomplete.
 */
export interface HasilLokasi { alamat: string; kota: string; kode_pos: string; provinsi: string | null }
const cache = new Map<string, { t: number; v: HasilLokasi }>();
const TTL = 10 * 60_000;
let giliran: Promise<unknown> = Promise.resolve();
let terakhir = 0;

/** Antrean global: jarak minimal 1,1 detik antar panggilan ke Nominatim. */
function antreNominatim<T>(fn: () => Promise<T>): Promise<T> {
  const jalan = giliran.then(async () => {
    const tunggu = Math.max(0, terakhir + 1100 - Date.now());
    if (tunggu) await new Promise((r) => setTimeout(r, tunggu));
    terakhir = Date.now();
    return fn();
  });
  giliran = jalan.catch(() => undefined);
  return jalan;
}

type Alamat = Record<string, string | undefined>;
function dariNominatim(a: Alamat): Omit<HasilLokasi, "provinsi"> & { negara: string | undefined; prov: string | undefined; iso?: string; kecamatan?: string } {
  const jalan = [a.road, a.neighbourhood ?? a.hamlet, a.village ?? a.suburb, a.city_district ?? a.subdistrict ?? a.municipality].filter(Boolean);
  return {
    alamat: [...new Set(jalan)].join(", "),
    kota: a.city ?? a.county ?? a.regency ?? a.town ?? "",
    iso: a["ISO3166-2-lvl4"], kecamatan: a.city_district,
    kode_pos: (a.postcode ?? "").replace(/\D/g, "").slice(0, 5),
    negara: a.country_code, prov: a.state ?? a.province,
  };
}

async function nominatim(lat: number, lon: number) {
  const u = new URL("https://nominatim.openstreetmap.org/reverse");
  u.search = new URLSearchParams({ format: "jsonv2", lat: String(lat), lon: String(lon), zoom: "18", addressdetails: "1", "accept-language": "id" }).toString();
  const r = await antreNominatim(() => fetch(u, { headers: { "User-Agent": process.env.GEOCODER_UA ?? "PresidenBallPython-Toko/1.0 (alamat pembeli; kontak lewat situs)" }, signal: AbortSignal.timeout(8000) }));
  if (!r.ok) throw new Error("geocoder");
  const j = (await r.json()) as { address?: Alamat };
  if (!j.address) throw new Error("kosong");
  return dariNominatim(j.address);
}

async function google(lat: number, lon: number, kunci: string) {
  const u = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&language=id&key=${kunci}`;
  const r = await fetch(u, { signal: AbortSignal.timeout(8000) });
  const j = (await r.json()) as { results?: { address_components: { long_name: string; types: string[] }[] }[] };
  const c = j.results?.[0]?.address_components;
  if (!r.ok || !c) throw new Error("kosong");
  const ambil = (t: string) => c.find((x) => x.types.includes(t))?.long_name;
  return {
    alamat: [...new Set([ambil("route"), ambil("sublocality_level_2") ?? ambil("neighborhood"), ambil("sublocality_level_1") ?? ambil("sublocality")].filter(Boolean))].join(", "),
    kota: ambil("administrative_area_level_2") ?? ambil("locality") ?? "", kode_pos: (ambil("postal_code") ?? "").slice(0, 5),
    negara: c.find((x) => x.types.includes("country")) ? (ambil("country") === "Indonesia" ? "id" : "xx") : undefined, prov: ambil("administrative_area_level_1"),
  };
}

export async function GET(req: Request) {
  const gagal = (status: number) => NextResponse.json({ ok: false, error: "Lokasi tidak bisa dibaca, isi manual saja" }, { status });
  if (!batasi(`lokasi:${await ipKlien()}`, 12, 60)) return gagal(429);
  const q = new URL(req.url).searchParams;
  const lat = Number(q.get("lat")), lon = Number(q.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -12 || lat > 7 || lon < 94 || lon > 142) return gagal(400);
  const kunci = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const c = cache.get(kunci);
  if (c && Date.now() - c.t < TTL) return NextResponse.json({ ok: true, ...c.v });
  try {
    const gk = process.env.GEOCODER === "google" ? process.env.GOOGLE_MAPS_API_KEY : undefined;
    const h = gk ? await google(lat, lon, gk) : await nominatim(lat, lon);
    if (h.negara && h.negara.toLowerCase() !== "id") return NextResponse.json({ ok: false, error: "Lokasimu di luar Indonesia, isi manual saja" }, { status: 422 });
    const regions = await repoPengaturan.regions();
    const region = cocokProvinsi(h.prov, regions) ?? cocokProvinsiIso((h as { iso?: string }).iso, regions);
    // DKI: Nominatim menaruh nama provinsi di `city`; pakai wilayah kota administrasi (mis. "Jakarta Pusat")
    const kec = (h as { kecamatan?: string }).kecamatan;
    const kota = cocokProvinsi(h.kota, regions) && kec ? kec : h.kota;
    const v: HasilLokasi = { alamat: h.alamat, kota, kode_pos: h.kode_pos, provinsi: region?.provinsi ?? null };
    cache.set(kunci, { t: Date.now(), v });
    if (cache.size > 500) cache.delete(cache.keys().next().value!);
    return NextResponse.json({ ok: true, ...v });
  } catch { return gagal(502); }
}
