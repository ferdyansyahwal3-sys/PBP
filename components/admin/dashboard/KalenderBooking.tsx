import { s } from "./estetika";

type Peristiwa = { tanggal: string; jenis: "booking" | "po"; teks: string };
const HARI = ["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"];

/** Kalender bulan berjalan (WIB, minggu mulai Senin) dengan titik pada tanggal batas booking dan estimasi PO, plus daftar yang akan datang. */
export function KalenderBooking({ peristiwa, sekarang }: { peristiwa: Peristiwa[]; sekarang: number }) {
  const w = new Date(sekarang + 7 * 3_600_000);
  const th = w.getUTCFullYear(), bl = w.getUTCMonth(), hariIni = w.getUTCDate();
  const awal = (new Date(Date.UTC(th, bl, 1)).getUTCDay() + 6) % 7;
  const jumlah = new Date(Date.UTC(th, bl + 1, 0)).getUTCDate();
  const kunci = (d: number) => `${th}-${String(bl + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const peta = new Map<string, Set<string>>();
  for (const p of peristiwa) (peta.get(p.tanggal) ?? peta.set(p.tanggal, new Set()).get(p.tanggal)!).add(p.jenis);
  const judul = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(th, bl, 1)));
  const hariIniKunci = kunci(hariIni);
  const depan = peristiwa.filter((p) => p.tanggal >= hariIniKunci).sort((a, b) => a.tanggal.localeCompare(b.tanggal)).slice(0, 4);
  const fmt = (t: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(t + "T00:00:00Z"));
  return (
    <div>
      <p className="text-[15px] font-semibold capitalize">{judul}</p>
      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center text-[12.5px]" role="grid" aria-label={`Kalender ${judul}`}>
        {HARI.map((h) => <span key={h} className="pb-1" style={{ color: "var(--d-redup)" }}>{h}</span>)}
        {Array.from({ length: awal }, (_, i) => <span key={"k" + i} />)}
        {Array.from({ length: jumlah }, (_, i) => {
          const d = i + 1, k = kunci(d), jenis = peta.get(k), ini = d === hariIni;
          return (
            <span key={d} role="gridcell" aria-current={ini ? "date" : undefined} className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full ${ini ? `${s.tombolEmas} font-semibold` : ""}`}>
              {d}
              {jenis && <span className="absolute bottom-0.5 flex gap-0.5" aria-label={[...jenis].join(", ")}>{[...jenis].map((j) => <i key={j} className="h-1 w-1 rounded-full" style={{ background: j === "booking" ? (ini ? "#553714" : "var(--d-emas)") : "var(--d-jingga)" }} />)}</span>}
            </span>
          );
        })}
      </div>
      <ul className="mt-4 flex flex-col gap-2 border-t pt-3 text-[13.5px]" style={{ borderColor: "var(--d-garis)" }}>
        {depan.length === 0 && <li style={{ color: "var(--d-redup)" }}>Belum ada batas booking atau estimasi PO terdekat.</li>}
        {depan.map((p, i) => (
          <li key={i} className="flex items-start gap-2.5"><i className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: p.jenis === "booking" ? "var(--d-emas)" : "var(--d-jingga)" }} aria-hidden /><span><span className="font-semibold">{fmt(p.tanggal)}</span> · {p.teks}</span></li>
        ))}
      </ul>
    </div>
  );
}
