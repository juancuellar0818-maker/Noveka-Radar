// Junta PNG del mismo alto en una tira horizontal (para revisar rápido varias imágenes). Sin dependencias.
// Uso: node lib/tira.mjs salida.png a.png b.png ...
import fs from "node:fs";
import zlib from "node:zlib";
function leer(f) {
  const b = fs.readFileSync(f);
  let i = 8, w, h, ct, idat = [];
  while (i < b.length) {
    const len = b.readUInt32BE(i), t = b.toString("latin1", i + 4, i + 8), d = b.subarray(i + 8, i + 8 + len);
    if (t === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; }
    if (t === "IDAT") idat.push(d);
    i += 12 + len;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 1;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const px = Buffer.alloc(w * h * 3), st = w * bpp;
  let prev = Buffer.alloc(st);
  for (let y = 0; y < h; y++) {
    const ft = raw[y * (st + 1)], line = Buffer.from(raw.subarray(y * (st + 1) + 1, (y + 1) * (st + 1)));
    for (let x = 0; x < st; x++) {
      const a = x >= bpp ? line[x - bpp] : 0, up = prev[x], c = x >= bpp ? prev[x - bpp] : 0;
      const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c);
      line[x] = (line[x] + [0, a, up, (a + up) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? up : c][ft]) & 255;
    }
    for (let x = 0; x < w; x++) {
      const al = bpp === 4 ? line[x * 4 + 3] / 255 : 1;
      for (let k = 0; k < 3; k++) { const v = bpp === 1 ? line[x] : line[x * bpp + k]; px[(y * w + x) * 3 + k] = Math.round(v * al + 40 * (1 - al)); }
    }
    prev = line;
  }
  return { w, h, px };
}
const [out, ...ins] = process.argv.slice(2);
const im = ins.map(leer), H = Math.max(...im.map((x) => x.h)), W = im.reduce((s, x) => s + x.w + 6, 0);
const img = Buffer.alloc(W * H * 3, 10);
let ox = 0;
for (const x of im) { for (let y = 0; y < x.h; y++) x.px.copy(img, (y * W + ox) * 3, y * x.w * 3, (y + 1) * x.w * 3); ox += x.w + 6; }
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) img.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
const ch = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([l, td, c]); };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch("IHDR", ih), ch("IDAT", zlib.deflateSync(raw)), ch("IEND", Buffer.alloc(0))]));
