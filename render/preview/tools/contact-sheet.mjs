// Contact sheet + ritmo de un MP4 (gratis, local, sin dependencias).
// Uso: node tools/contact-sheet.mjs <video.mp4> <salida.png> [cada=0.5] [columnas=8]
// 1. Arma una hoja PNG con un cuadro cada 0,5 s (el número de cada celda es el segundo).
// 2. Reporta el ritmo: planos quietos de más de 1,2 s (nada se mueve) y cuadros "pobres"
//    (casi sin detalle: pantalla vacía o un solo bloque de color).
// Usa el ffmpeg que trae Remotion (solo tiene el filtro scale), por eso el PNG se arma aquí.
import { ffmpeg } from "./ff.mjs";
import fs from "node:fs";
import zlib from "node:zlib";

const [file, outPng, cadaArg, colsArg] = process.argv.slice(2);
if (!file || !outPng) {
  console.error("Uso: node tools/contact-sheet.mjs <video.mp4> <salida.png> [cada=0.5] [columnas=8]");
  process.exit(2);
}
const CADA = Number(cadaArg ?? 0.5);
const COLS = Number(colsArg ?? 8);
const FPS = 30;
const CW = 180, CH = 320; // celda 9:16 (180*3 bytes = múltiplo de 4, sin relleno en AVI)

function frames(w, h, pix, rate) {
  const r = ffmpeg(["-v", "error", "-i", file, "-vf", `scale=${w}:${h},format=${pix}`, ...(rate ? ["-r", String(rate)] : []), "-c:v", "rawvideo", "-f", "avi", "-"], { maxBuffer: 2 ** 30 });
  if (r.status !== 0) {
    console.error(r.stderr.toString());
    process.exit(2);
  }
  const bpp = pix === "gray" ? 1 : 3;
  const size0 = w * h * bpp;
  const avi = r.stdout;
  const out = [];
  for (let i = avi.indexOf("movi"); i >= 0 && i + 8 <= avi.length; ) {
    const tag = avi.toString("latin1", i, i + 4);
    if (tag === "00dc" || tag === "00db") {
      const size = avi.readUInt32LE(i + 4);
      if (size === size0) out.push(avi.subarray(i + 8, i + 8 + size));
      else if (size === 0 && out.length) out.push(out[out.length - 1]);
      i += 8 + size + (size % 2);
    } else i = avi.indexOf("00d", i + 1);
  }
  return out;
}

// ── Ritmo (miniatura gris 56×96, todos los cuadros) ──
const Wd = 56, Hd = 96;
const g = frames(Wd, Hd, "gray");
const n = g.length;
const diff = [0];
const detalle = [];
for (let f = 0; f < n; f++) {
  let s = 0, s2 = 0, d = 0, borde = 0;
  for (let i = 0; i < Wd * Hd; i++) {
    const v = g[f][i];
    s += v; s2 += v * v;
    if (f > 0) d += Math.abs(v - g[f - 1][i]);
    if (i % Wd > 0) borde += Math.abs(v - g[f][i - 1]) > 18 ? 1 : 0;
  }
  if (f > 0) diff.push(d / (Wd * Hd));
  detalle.push(borde / (Wd * Hd)); // fracción de píxeles con borde: < 0,03 = casi vacío
}
const QUIETO = 0.35; // cambio medio por cuadro (0–255) por debajo del cual "nada se mueve"
const quietos = [];
let ini = -1;
for (let f = 1; f <= n; f++) {
  const q = f < n && diff[f] < QUIETO;
  if (q && ini < 0) ini = f - 1;
  if (!q && ini >= 0) {
    if (f - ini > 36) quietos.push([ini / FPS, f / FPS]);
    ini = -1;
  }
}
const pobres = [];
for (let f = 0; f < n; f += 15) if (detalle[f] < 0.015) pobres.push((f / FPS).toFixed(1));
const tQuieto = quietos.reduce((a, [x, y]) => a + (y - x), 0);
const durS = n / FPS;
console.log(`Video ${file}: ${n} cuadros, ${durS.toFixed(2)} s`);
console.log(`Planos quietos > 1,2 s: ${quietos.length} (${tQuieto.toFixed(1)} s, ${Math.round((100 * tQuieto) / durS)} % del video)`);
for (const [x, y] of quietos) console.log(`  quieto ${x.toFixed(1)}–${y.toFixed(1)} s (${(y - x).toFixed(1)} s)`);
console.log(`Cuadros pobres (casi sin detalle), muestreo cada 0,5 s: ${pobres.length ? pobres.join(", ") + " s" : "ninguno"}`);

// ── Hoja (RGB) ──
// Se decodifica todo a 30 fps y se toma 1 de cada CADA*30 cuadros: con "-r" ffmpeg corría las etiquetas de tiempo.
const paso = Math.max(1, Math.round(CADA * FPS));
const rgb = frames(CW, CH, "rgb24").filter((_, k) => k % paso === 0); // AVI rawvideo rgb24: RGB de arriba hacia abajo
const idx = rgb.map((_, k) => k);
const rows = Math.ceil(idx.length / COLS);
const GAP = 6, PAD = 6;
const W = COLS * CW + (COLS + 1) * GAP, H = rows * CH + (rows + 1) * GAP;
const img = Buffer.alloc(W * H * 3, 0);
for (let i = 0; i < img.length; i += 3) { img[i] = 5; img[i + 1] = 7; img[i + 2] = 11; }
const DIG = { "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111", "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001001001001", "8": "111101111101111", "9": "111101111001111", ".": "000000000000010", s: "000011110011110" };
function texto(x0, y0, str, k = 3) {
  const w = str.length * 4 * k + 2 * k, h = 5 * k + 2 * k;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = ((y0 + y) * W + x0 + x) * 3;
    img[p] = 0; img[p + 1] = 0; img[p + 2] = 0;
  }
  [...str].forEach((c, j) => {
    const m = DIG[c];
    if (!m) return;
    for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (m[r * 3 + q] === "1")
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        const p = ((y0 + k + r * k + a) * W + x0 + k + (j * 4 + q) * k + b) * 3;
        img[p] = 255; img[p + 1] = 255; img[p + 2] = 255;
      }
  });
}
idx.forEach((f, k) => {
  const cx = GAP + (k % COLS) * (CW + GAP), cy = GAP + Math.floor(k / COLS) * (CH + GAP);
  const src = rgb[k];
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    const s = (y * CW + x) * 3;
    const p = ((cy + y) * W + cx + x) * 3;
    img[p] = src[s]; img[p + 1] = src[s + 1]; img[p + 2] = src[s + 2];
  }
  texto(cx + PAD, cy + PAD, `${(f * CADA).toFixed(1)}s`);
});
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) img.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0);
  return Buffer.concat([len, td, crc]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
fs.writeFileSync(outPng, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 6 })), chunk("IEND", Buffer.alloc(0))]));
console.log(`Hoja: ${outPng} (${idx.length} cuadros, uno cada ${CADA} s, ${W}×${H})`);
