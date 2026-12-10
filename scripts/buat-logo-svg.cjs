// Menjiplak public/brand/logo-pbp.png (hanya 256x86) menjadi vektor tajam public/brand/logo-pbp.svg
// untuk tampilan besar (halaman masuk admin dan layar memuat). Jalankan lagi bila logo diganti.
const sharp = require("sharp");
const fs = require("node:fs");
const K = 6, AMBANG = 140;

(async () => {
  const { data, info } = await sharp("public/brand/logo-pbp.png").ensureAlpha().extractChannel("alpha")
    .resize({ width: 256 * K, kernel: "cubic" }).raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, c = info.channels;
  const v = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : data[(y * W + x) * c]) - AMBANG;

  // marching squares: ruas berarah (bagian terisi selalu di sisi yang sama), titik potong diinterpolasi
  const sambung = new Map(), titik = new Map();
  const potong = (x1, y1, x2, y2) => {
    const id = `${x1},${y1},${x2},${y2}`;
    if (!titik.has(id)) { const a = v(x1, y1), t = a / (a - v(x2, y2)); titik.set(id, [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]); }
    return id;
  };
  for (let y = -1; y < H; y++) for (let x = -1; x < W; x++) {
    const sudut = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
    const isi = sudut.map(([a, b]) => v(a, b) > 0);
    const masuk = [], keluar = [];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      if (isi[i] === isi[j]) continue;
      const [p, q] = i < 2 ? [sudut[i], sudut[j]] : [sudut[j], sudut[i]];
      (isi[i] ? keluar : masuk).push([i, potong(...p, ...q)]);
    }
    for (const [i, id] of masuk) sambung.set(id, keluar.map(([j, k]) => [(j - i + 4) % 4, k]).sort((a, b) => a[0] - b[0])[0][1]);
  }

  // Douglas-Peucker
  const sederhana = (p, e) => {
    if (p.length < 3) return p;
    const [a, b] = [p[0], p[p.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    let jauh = 0, k = 0;
    for (let i = 1; i < p.length - 1; i++) {
      const d = Math.abs(dy * (p[i][0] - a[0]) - dx * (p[i][1] - a[1])) / n;
      if (d > jauh) { jauh = d; k = i; }
    }
    return jauh > e ? [...sederhana(p.slice(0, k + 1), e).slice(0, -1), ...sederhana(p.slice(k), e)] : [a, b];
  };

  let d = "";
  const sudah = new Set();
  for (const awal of sambung.keys()) {
    if (sudah.has(awal)) continue;
    let p = [];
    for (let id = awal; id && !sudah.has(id); id = sambung.get(id)) { sudah.add(id); p.push(titik.get(id)); }
    if (p.length < 12) continue;
    // haluskan tangga piksel, lalu buang titik berlebih
    for (let u = 0; u < 40; u++) p = p.map((q, i) => { const a = p.at(i - 1), b = p[(i + 1) % p.length]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
    const h = Math.floor(p.length / 2);
    const r = [...sederhana(p.slice(0, h + 1), 1.7).slice(0, -1), ...sederhana([...p.slice(h), p[0]], 1.7).slice(0, -1)];
    // sudut tajam tetap sudut, belokan landai jadi kurva
    const f = ([x, y]) => `${+((x + 0.5) / K).toFixed(2)} ${+((y + 0.5) / K).toFixed(2)}`;
    const tengah = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    d += "M" + f(tengah(r.at(-1), r[0]));
    r.forEach((q, i) => {
      const a = r.at(i - 1), b = r[(i + 1) % r.length];
      const belok = Math.abs(Math.atan2(Math.sin(Math.atan2(b[1] - q[1], b[0] - q[0]) - Math.atan2(q[1] - a[1], q[0] - a[0])), Math.cos(Math.atan2(b[1] - q[1], b[0] - q[0]) - Math.atan2(q[1] - a[1], q[0] - a[0]))));
      d += belok < 0.75 ? `Q${f(q)} ${f(tengah(q, b))}` : `L${f(q)}L${f(tengah(q, b))}`;
    });
    d += "Z";
  }
  fs.writeFileSync("public/brand/logo-pbp.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="86" viewBox="0 0 256 86"><path fill="#2B1A0E" fill-rule="evenodd" d="${d}"/></svg>\n`);
})();
