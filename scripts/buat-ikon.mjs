// Ikon aplikasi (M6): logo krem di latar mocha, dari aset/logo-pbp.png (hitam di putih). Jalankan: node scripts/buat-ikon.mjs
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
const src = await sharp("aset/logo-pbp.png").flatten({ background: "#ffffff" }).trim({ threshold: 12 }).greyscale().negate().png().toBuffer();

async function ikon(ukuran, lebar, nama) {
  // topeng logo diperbesar lalu tepinya ditajamkan (sumber hanya 313 px)
  const { data, info } = await sharp(src).resize({ width: Math.round(ukuran * lebar), kernel: "lanczos3" }).linear(1.5, -64).extractChannel(0).raw().toBuffer({ resolveWithObject: true });
  const logo = await sharp({ create: { width: info.width, height: info.height, channels: 3, background: "#FBF3E4" } })
    .joinChannel(data, { raw: { width: info.width, height: info.height, channels: 1 } }).png().toBuffer();
  const latar = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ukuran}" height="${ukuran}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7A5636"/><stop offset="1" stop-color="#553714"/></linearGradient></defs><rect width="${ukuran}" height="${ukuran}" fill="url(#g)"/></svg>`);
  await sharp(latar).composite([{ input: logo, gravity: "centre" }]).flatten({ background: "#553714" }).png().toFile(`public/ikon/${nama}.png`);
}
await mkdir("public/ikon", { recursive: true });
await ikon(192, 0.8, "ikon-192");
await ikon(512, 0.8, "ikon-512");
await ikon(512, 0.64, "ikon-maskable-512"); // zona aman maskable: lingkaran 80%
await ikon(180, 0.78, "apple-180");
console.log("ikon dibuat di public/ikon");
