/**
 * Adegan taman untuk halaman masuk admin: pohon besar, ular melilit batang,
 * daun hijau hidup, langit gradasi hangat (palet poster Fore: karamel/amber/krem).
 * Murni SVG (tanpa gambar luar) supaya ringan. Kalau nanti ada foto asli,
 * cukup taruh di public/brand/login-hero.jpg dan tambahkan <img> di atas SVG ini.
 */

function acak(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const HIJAU = ["#2F8F3A", "#3FA34D", "#58B947", "#7CC242", "#9ACD32", "#1F7A34", "#4CAF50"];

type Titik = { x: number; y: number; r: number; n: number };

function daunGugus(titik: Titik[], seed: number) {
  const rnd = acak(seed);
  const hasil: { x: number; y: number; rot: number; s: number; w: string }[] = [];
  for (const t of titik) {
    for (let i = 0; i < t.n; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * t.r;
      hasil.push({
        x: t.x + Math.cos(a) * d,
        y: t.y + Math.sin(a) * d * 0.7,
        rot: rnd() * 360,
        s: 0.7 + rnd() * 0.9,
        w: HIJAU[Math.floor(rnd() * HIJAU.length)],
      });
    }
  }
  return hasil;
}

const KANOPI: Titik[] = [
  { x: 150, y: 120, r: 110, n: 70 },
  { x: 330, y: 70, r: 130, n: 80 },
  { x: 500, y: 150, r: 110, n: 70 },
  { x: 90, y: 330, r: 70, n: 34 },
  { x: 540, y: 310, r: 80, n: 40 },
  { x: 420, y: 230, r: 70, n: 34 },
  { x: 230, y: 250, r: 60, n: 26 },
];

const SEMAK: Titik[] = [
  { x: 60, y: 770, r: 90, n: 40 },
  { x: 540, y: 775, r: 100, n: 46 },
  { x: 300, y: 800, r: 120, n: 40 },
];

const BUNGA = [
  [90, 742, "#F2A33A"], [140, 765, "#FFD27A"], [470, 750, "#F2A33A"], [520, 735, "#FFE3A8"],
  [410, 780, "#FFD27A"], [190, 788, "#F2A33A"], [560, 770, "#FFD27A"], [40, 790, "#FFE3A8"],
] as const;

const LEAF = "M0 0 C 8 -13, 26 -14, 38 0 C 26 14, 8 13, 0 0 Z";

export function TamanLogin({ className = "" }: { className?: string }) {
  const kanopi = daunGugus(KANOPI, 11);
  const semak = daunGugus(SEMAK, 29);
  return (
    <svg
      viewBox="0 0 600 860"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="tl-langit" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#4A2A0E" />
          <stop offset="0.38" stopColor="#8A5422" />
          <stop offset="0.72" stopColor="#E59A32" />
          <stop offset="1" stopColor="#FFD98E" />
        </linearGradient>
        <radialGradient id="tl-matahari" cx="0.72" cy="0.62" r="0.5">
          <stop offset="0" stopColor="#FFF1C9" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#FFC764" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFB347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tl-batang" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2B170A" />
          <stop offset="0.35" stopColor="#5A3517" />
          <stop offset="0.7" stopColor="#7A4B22" />
          <stop offset="1" stopColor="#3A200D" />
        </linearGradient>
        <linearGradient id="tl-ular" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2E7D32" />
          <stop offset="0.5" stopColor="#7CC242" />
          <stop offset="1" stopColor="#1E6B2B" />
        </linearGradient>
        <linearGradient id="tl-rumput" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5DB34A" />
          <stop offset="1" stopColor="#1C6B2C" />
        </linearGradient>
        <filter id="tl-lembut" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="tl-bayang" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#1a0d02" floodOpacity="0.45" />
        </filter>
        <pattern id="tl-kulit" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="14" height="14" fill="none" />
          <path d="M0 7 L7 0 L14 7 L7 14 Z" fill="none" stroke="#143F1A" strokeOpacity="0.55" strokeWidth="1.2" />
        </pattern>
      </defs>

      {/* langit + matahari */}
      <rect width="600" height="860" fill="url(#tl-langit)" />
      <rect width="600" height="860" fill="url(#tl-matahari)" />
      <circle cx="430" cy="535" r="46" fill="#FFF3D1" opacity="0.9" />

      {/* bukit jauh berkabut */}
      <path d="M0 640 C 90 560, 170 600, 260 570 C 350 540, 440 610, 600 560 L600 860 L0 860 Z" fill="#3E8E43" opacity="0.55" />
      <path d="M0 690 C 110 630, 210 670, 310 640 C 410 612, 500 670, 600 630 L600 860 L0 860 Z" fill="#2E7D3A" opacity="0.8" />

      {/* batang pohon */}
      <g filter="url(#tl-bayang)">
        <path
          d="M205 860 C 225 720, 250 610, 244 500 C 240 400, 272 300, 318 215 L372 238 C 338 320, 322 400, 334 490 C 346 600, 372 740, 410 860 Z"
          fill="url(#tl-batang)"
        />
        {/* cabang kanan */}
        <path d="M330 330 C 400 300, 470 270, 580 215 L 590 238 C 480 300, 410 335, 336 372 Z" fill="url(#tl-batang)" />
        {/* cabang kiri */}
        <path d="M252 450 C 190 420, 120 395, 20 360 L 14 384 C 110 420, 180 455, 250 492 Z" fill="url(#tl-batang)" />
        {/* cabang atas */}
        <path d="M300 250 C 290 190, 250 140, 200 100 L 216 84 C 270 124, 318 180, 336 244 Z" fill="url(#tl-batang)" />
      </g>
      {/* serat kulit kayu */}
      <g stroke="#1F1006" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" fill="none">
        <path d="M232 820 C 246 700, 262 600, 258 500" />
        <path d="M262 840 C 278 710, 292 610, 288 505" />
        <path d="M300 850 C 316 720, 326 620, 322 510" />
        <path d="M340 850 C 350 720, 352 620, 348 520" />
        <path d="M275 470 C 280 400, 300 330, 326 272" />
        <path d="M310 440 C 312 380, 326 320, 348 276" />
      </g>
      <g stroke="#C98B4A" strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M248 800 C 262 690, 276 600, 272 500" />
        <path d="M322 810 C 334 700, 338 610, 334 520" />
      </g>

      {/* daun kanopi */}
      <g>
        {kanopi.map((d, i) => (
          <path key={i} d={LEAF} fill={d.w} transform={`translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${d.rot.toFixed(0)}) scale(${d.s.toFixed(2)})`} opacity="0.96" />
        ))}
      </g>
      {/* kilau daun */}
      <g fill="#C8F07A" opacity="0.5">
        {kanopi.filter((_, i) => i % 7 === 0).map((d, i) => (
          <ellipse key={i} cx={d.x + 5} cy={d.y - 2} rx="9" ry="2.4" transform={`rotate(${d.rot.toFixed(0)} ${d.x.toFixed(1)} ${d.y.toFixed(1)})`} />
        ))}
      </g>

      {/* ular melilit batang -> naik ke cabang kanan */}
      <g filter="url(#tl-bayang)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M232 700 C 330 676, 368 632, 292 596 C 214 560, 232 516, 330 506 C 398 498, 392 452, 316 436 C 244 420, 262 372, 340 346 C 410 322, 470 300, 552 262"
          stroke="#103A18"
          strokeWidth="29"
        />
        <path
          d="M232 700 C 330 676, 368 632, 292 596 C 214 560, 232 516, 330 506 C 398 498, 392 452, 316 436 C 244 420, 262 372, 340 346 C 410 322, 470 300, 552 262"
          stroke="url(#tl-ular)"
          strokeWidth="25"
        />
        <path
          d="M232 700 C 330 676, 368 632, 292 596 C 214 560, 232 516, 330 506 C 398 498, 392 452, 316 436 C 244 420, 262 372, 340 346 C 410 322, 470 300, 552 262"
          stroke="url(#tl-kulit)"
          strokeWidth="25"
        />
        {/* pita kuning di punggung */}
        <path
          d="M232 700 C 330 676, 368 632, 292 596 C 214 560, 232 516, 330 506 C 398 498, 392 452, 316 436 C 244 420, 262 372, 340 346 C 410 322, 470 300, 552 262"
          stroke="#F2CF98"
          strokeOpacity="0.85"
          strokeWidth="5"
          strokeDasharray="1 11"
        />
        {/* kilau */}
        <path
          d="M236 692 C 330 668, 362 628, 290 592 C 220 558, 238 520, 330 512"
          stroke="#E4F8B0"
          strokeOpacity="0.45"
          strokeWidth="5"
          transform="translate(-3 -5)"
        />
      </g>
      {/* kepala ular di cabang */}
      <g transform="translate(548 262) rotate(-24)">
        <path d="M-6 -15 C 10 -20, 34 -14, 44 0 C 34 14, 10 20, -6 15 Z" fill="#1E6B2B" />
        <path d="M-6 -15 C 10 -20, 34 -14, 44 0 C 34 14, 10 20, -6 15 Z" fill="url(#tl-kulit)" />
        <path d="M2 -12 C 16 -16, 30 -11, 38 -3" stroke="#B6E36A" strokeOpacity="0.6" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="26" cy="-6" r="5.2" fill="#FFD84D" />
        <ellipse cx="26.8" cy="-6" rx="1.6" ry="4.2" fill="#1A0D02" />
        <circle cx="25" cy="-8" r="1.2" fill="#fff" />
        <path d="M44 0 L 62 -3 M 62 -3 L 70 -9 M 62 -3 L 70 3" stroke="#D4402C" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>

      {/* kunang-kunang / debu cahaya */}
      <g fill="#FFF3C4">
        {[[70, 520], [120, 610], [510, 470], [560, 560], [200, 560], [450, 650], [90, 440]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 2 ? 2.4 : 3.4} opacity="0.85" filter="url(#tl-lembut)" />
        ))}
      </g>

      {/* rumput + semak depan */}
      <path d="M0 790 C 100 760, 200 780, 300 768 C 400 756, 500 780, 600 760 L600 860 L0 860 Z" fill="url(#tl-rumput)" />
      <g>
        {semak.map((d, i) => (
          <path key={i} d={LEAF} fill={d.w} transform={`translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${d.rot.toFixed(0)}) scale(${(d.s * 1.1).toFixed(2)})`} />
        ))}
      </g>
      {BUNGA.map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-6" rx="3.6" ry="6" fill={c} transform={`rotate(${a})`} />
          ))}
          <circle r="3" fill="#8A5422" />
        </g>
      ))}
    </svg>
  );
}
