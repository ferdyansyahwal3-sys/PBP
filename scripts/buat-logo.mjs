// Membuat logo transparan (png + webp) dari aset/logo-pbp.png (hitam di putih).
import sharp from "sharp";
const src = "aset/logo-pbp.png";
const flat = await sharp(src).flatten({ background: "#ffffff" }).trim({ threshold: 12 }).toBuffer();
const { data, info } = await sharp(flat).greyscale().raw().toBuffer({ resolveWithObject: true });
const m = 10; // margin kecil
const w = info.width, h = info.height;
const rgba = Buffer.alloc(w * h * 4);
for (let i = 0; i < w * h; i++) {
  const a = 255 - data[i]; // gelap = opak
  rgba[i * 4] = 0x1f; rgba[i * 4 + 1] = 0x13; rgba[i * 4 + 2] = 0x08; rgba[i * 4 + 3] = a;
}
const base = sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).extend({ top: m, bottom: m, left: m, right: m, background: { r: 0, g: 0, b: 0, alpha: 0 } });
await base.clone().png().toFile("public/brand/logo-pbp.png");
await base.clone().webp({ quality: 90, alphaQuality: 100 }).toFile("public/brand/logo-pbp.webp");
console.log("logo", w + 2 * m, "x", h + 2 * m);
