/**
 * Hiasan latar yang halus: garis tipis daun dan ular, opasitas rendah, hanya di tepi (permintaan Ferdy 2026-11-30:
 * "aksen daun atau ular, jangan terlalu ramai"). Tidak interaktif, disembunyikan dari pembaca layar.
 * Pakai di dalam wadah `relative` + `overflow-x-clip`. Satu-dua per bagian, tidak lebih.
 */
export type PropsHiasan = {
  jenis: "daun" | "ular" | "lepas";
  /** Sisi layar tempat cabang daun berada. Arah cabang selalu dari pinggir ke tengah (HP, tab, laptop): `kiri` normal, `kanan` dibalik. */
  sisi?: "kiri" | "kanan";
  className?: string;
};

function Daun({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0 C 12 -13 34 -13 52 0 C 34 13 12 13 0 0 Z" />
      <path d="M2 0 L 46 0" />
    </g>
  );
}

/** Ular utuh: badan meruncing dari ekor, kepala lebih lebar dari leher, bercak punggung khas ball python, mata, lidah bercabang. */
const ULAR = {
  badan: "M9.4 126.5 L12.7 130.7 L16.6 134 L20.9 136.5 L25.6 138 L30.4 138.7 L35.4 138.5 L40.4 137.3 L45.3 135.3 L50.1 132.4 L54.6 128.6 L58.7 123.9 L62.6 118.4 L68.8 107.1 L74 96.3 L78.4 86.2 L82.3 76.8 L85.9 68.3 L89.4 60.9 L92.9 54.9 L96.5 50.1 L100.2 46.8 L104.4 44.4 L109.7 43 L116.2 42.4 L121.1 43.7 L124.6 46.3 L128.1 50.9 L131.4 57.8 L134.6 66.6 L137.7 76.6 L141.4 87.1 L146.2 97.8 L152.5 108.1 L161.3 117.3 L173.1 124.1 L187.3 127 L199.6 126.1 L210.3 122.2 L218.7 115.9 L224.9 108.5 L229.6 100.9 L233.5 93.5 L237.1 86.3 L240.8 79.9 L244.8 74.2 L249.5 69.5 L255.3 65.8 L263.2 63.1 C269.5 64.9 278 67 286.5 63.1 C295 59.7 302.4 55.4 301.5 49.5 C300.5 43.6 292.1 41.9 282.9 41.4 C273.6 40.4 266.3 45.2 260.8 48.9 L249.6 51.1 L239.9 55.5 L231.9 61.5 L225.3 68.4 L219.8 75.6 L215 82.5 L210.6 88.8 L206.4 93.8 L202.4 97.4 L198.6 99.4 L194.5 100.7 L188.7 101 L182.3 99.8 L177.6 97.1 L173.4 92.6 L169.3 85.9 L165.6 77.5 L161.8 67.9 L157.6 57.9 L153 47.8 L147.2 38.1 L139.4 29.6 L128.8 23.5 L115.8 21.6 L105 23.4 L95.9 27 L88.3 32.2 L82.4 38.7 L77.7 46.1 L74.1 54.1 L71 62.6 L68.2 71.7 L65.2 81.3 L62 91.6 L58.1 102.3 L53.4 113.6 L50.9 118.3 L47.9 122.4 L44.8 125.8 L41.4 128.6 L37.8 130.6 L34.1 132 L30.3 132.7 L26.4 132.8 L22.5 132.1 L18.6 130.7 L14.6 128.4 L10.6 125.5 Z",
  bercak: "M64 103.7 C68.3 104.2 66.3 99.5 67.6 98.7 C71.1 98.2 70.9 93.6 68.6 92.6 C65.3 91.9 66 96.8 64.3 98 C61.8 98.9 61.4 102.7 64 103.7 Z M75.8 72.2 C82.7 72.9 79.3 65.8 81.2 64.6 C86.7 63.9 86.1 56.9 82.4 55.4 C77.1 54.3 78.5 61.6 75.9 63.5 C72 64.9 71.7 70.5 75.8 72.2 Z M96.6 35.7 C100.9 44.3 105.5 34.9 108.1 36.2 C112.8 42.1 119.3 36.1 118 30.6 C115.2 23.7 109 30.9 105.3 29.2 C101 25.8 95.2 29.7 96.6 35.7 Z M137.4 43 C130.3 48.5 139.5 50 138.7 52.4 C134.1 57.6 140.6 61.5 145.4 59.1 C151.3 55.2 143.8 51.9 144.7 48.4 C147.2 44.2 142.6 40.4 137.4 43 Z M151.6 79.2 C141.1 87 154.3 88.6 153 91.9 C146.1 99.2 155.1 104.2 162.1 100.8 C170.8 95.3 160.2 91.1 161.7 86.3 C165.6 80.5 159.4 75.5 151.6 79.2 Z M179 113.5 C180.3 123.8 186.1 115.3 187.8 117.4 C190.1 124.9 196.7 120.5 197 114.5 C196.5 106.3 189.9 112.1 187.3 109.2 C184.9 104.4 179.4 106.8 179 113.5 Z M216 101.6 C226 105.1 221.8 94.8 224.7 94 C232.9 95.1 232.8 86 227.5 82.8 C219.8 79.4 221.1 89.2 217.1 90.6 C211.2 90.9 210.1 98 216 101.6 Z M237.4 68.3 C242.4 72.7 241.6 66 243.4 66.2 C247.8 68.9 249.2 63.8 246.7 60.7 C242.9 57 242.1 62.7 239.6 62.5 C236.3 61.3 234.6 64.9 237.4 68.3 Z",
  garisMata: "M295.1 47.5 C286.5 44.9 276.6 46.5 266.4 52.2",
  mata: [285.9, 47],
  lidah: "M301.5 49.5 L311.3 47.9 L317.4 41.8 M311.3 47.9 L319.1 51.7",
};

export function Hiasan({ jenis, sisi, className = "" }: PropsHiasan) {
  if (sisi === "kanan" && jenis === "daun") className = `${className} -scale-x-100`;
  const gaya = "pointer-events-none absolute -z-10 text-mocha-700 opacity-[.13]";
  if (jenis === "lepas")
    return (
      <svg aria-hidden="true" width="70" height="40" viewBox="0 0 70 40" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={`${gaya} ${className}`}>
        <Daun x={8} y={20} r={0} />
      </svg>
    );
  if (jenis === "daun")
    return (
      <svg aria-hidden="true" width="140" height="200" viewBox="0 0 180 260" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={`${gaya} ${className}`}>
        <path d="M24 250 C 40 190, 70 120, 150 14" />
        <Daun x={40} y={205} r={-150} />
        <Daun x={46} y={190} r={-20} />
        <Daun x={64} y={155} r={-160} s={0.95} />
        <Daun x={72} y={140} r={-28} s={0.95} />
        <Daun x={92} y={105} r={-165} s={0.85} />
        <Daun x={102} y={90} r={-38} s={0.85} />
        <Daun x={122} y={58} r={-170} s={0.7} />
        <Daun x={130} y={44} r={-48} s={0.7} />
      </svg>
    );
  return (
    <svg aria-hidden="true" width="200" height="94" viewBox="0 0 320 150" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`${gaya.replace("opacity-[.13]", "opacity-[.18]")} ${className}`}>
      <path d={ULAR.badan} fill="currentColor" fillOpacity=".12" />
      <path d={ULAR.bercak} fill="currentColor" fillOpacity=".45" strokeWidth="1" />
      <path d={ULAR.garisMata} />
      <circle cx={ULAR.mata[0]} cy={ULAR.mata[1]} r="2.4" fill="currentColor" />
      <path d={ULAR.lidah} />
    </svg>
  );
}
