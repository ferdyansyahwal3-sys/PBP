// Ikon aplikasi (M6): logo krem di latar mocha, dari aset/logo-pbp.png (hitam di putih). Jalankan: node scripts/buat-ikon.mjs
import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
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

// favicon (tab browser): logo ular vektor, krem di kotak mocha; dibuat selebar mungkin supaya terbaca di 16 px
const vektor = (await readFile("public/brand/logo-pbp.svg", "utf8")).replaceAll("#2B1A0E", "#FBF3E4");
const tab = async (u) => {
  const logo = await sharp(Buffer.from(vektor), { density: 600 }).resize({ width: Math.round(u * 0.96) }).png().toBuffer();
  const kotak = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${u}" height="${u}"><rect width="${u}" height="${u}" rx="${u * 0.2}" fill="#553714"/></svg>`);
  return sharp(kotak).composite([{ input: logo, gravity: "centre" }]).ensureAlpha().png().toBuffer();
};
const ukuran = [16, 32, 48], gambar = await Promise.all(ukuran.map(tab));
const kepala = Buffer.alloc(6 + 16 * ukuran.length);
kepala.writeUInt16LE(1, 2); kepala.writeUInt16LE(ukuran.length, 4);
let letak = kepala.length;
ukuran.forEach((u, i) => {
  const o = 6 + 16 * i;
  kepala[o] = u; kepala[o + 1] = u; kepala.writeUInt16LE(1, o + 4); kepala.writeUInt16LE(32, o + 6);
  kepala.writeUInt32LE(gambar[i].length, o + 8); kepala.writeUInt32LE(letak, o + 12);
  letak += gambar[i].length;
});
await writeFile("app/favicon.ico", Buffer.concat([kepala, ...gambar]));
console.log("ikon dibuat di public/ikon dan app/favicon.ico");
