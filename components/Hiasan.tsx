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
    <svg aria-hidden="true" width="200" height="94" viewBox="0 0 320 150" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className={`${gaya} ${className}`}>
      <path d="M8 118 C 52 18, 104 18, 150 78 S 250 140, 292 58" strokeWidth="13" opacity=".55" />
      <path d="M8 118 C 52 18, 104 18, 150 78 S 250 140, 292 58" strokeWidth="1.2" strokeDasharray="1 9" />
      <path d="M292 58 C 304 40, 316 44, 314 52 C 312 60, 300 62, 292 58 Z" strokeWidth="1.2" />
      <path d="M314 50 L 320 46 M314 50 L 320 54" strokeWidth="1.2" />
    </svg>
  );
}
