// Genera, 100 % local y sin dependencias, los efectos de sonido y el grano de los anuncios:
//   render/remotion/public/sfx/{whoosh,whoosh2,tick,riser,impacto}.wav  (mono, 44,1 kHz)
//   render/remotion/public/fx/grano-{0..3}.png                         (ruido fino 256×256 con alfa)
// Uso: node sfx.mjs
// Todo sale de fórmulas (ruido filtrado, senos con barrido), con semilla fija: siempre igual.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PUB = path.resolve(AQUI, "../../render/remotion/public");
const SR = 44100;

function azar(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wav(nombre, muestras) {
  const n = muestras.length;
  const b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVE", 8); b.write("fmt ", 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  const pico = Math.max(1e-6, ...muestras.map(Math.abs));
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round((muestras[i] / pico) * 0.89 * 32767), 44 + i * 2);
  fs.writeFileSync(path.join(PUB, "sfx", nombre), b);
}

// Filtro pasabanda simple (biquad) con frecuencia que cambia en el tiempo.
function pasabanda(x, frec, q = 1.2) {
  const y = new Float64Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const w0 = (2 * Math.PI * frec(i / SR)) / SR;
    const al = Math.sin(w0) / (2 * q);
    const a0 = 1 + al;
    const b0 = al / a0, b2 = -al / a0, a1 = (-2 * Math.cos(w0)) / a0, a2 = (1 - al) / a0;
    const v = b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
const ruido = (seg, seed) => { const r = azar(seed); return Float64Array.from({ length: Math.round(seg * SR) }, () => r() * 2 - 1); };
const env = (x, f) => x.map((v, i) => v * f(i / SR, x.length / SR));

fs.mkdirSync(path.join(PUB, "sfx"), { recursive: true });
fs.mkdirSync(path.join(PUB, "fx"), { recursive: true });

// whoosh: ruido con pasabanda que sube y baja, envolvente en campana (0,55 s)
wav("whoosh.wav", env(pasabanda(ruido(0.55, 1), (t) => 300 + 2600 * Math.sin(Math.PI * Math.min(1, t / 0.55)), 1.6), (t, d) => Math.pow(Math.sin(Math.PI * t / d), 2)));
// whoosh2: más corto y agudo (0,35 s), para cortes rápidos
wav("whoosh2.wav", env(pasabanda(ruido(0.35, 2), (t) => 900 + 4000 * (t / 0.35), 2.2), (t, d) => Math.pow(Math.sin(Math.PI * t / d), 1.5)));
// tick: clic seco (40 ms) de seno agudo con caída rápida + un poco de ruido
{
  const r = azar(3);
  wav("tick.wav", Float64Array.from({ length: Math.round(0.04 * SR) }, (_, i) => { const t = i / SR; return (Math.sin(2 * Math.PI * 2400 * t) * 0.7 + (r() * 2 - 1) * 0.3) * Math.exp(-t * 140); }));
}
// riser: ruido que sube de tono y volumen (1,2 s) + seno que sube
{
  const n = ruido(1.2, 4);
  const f = pasabanda(n, (t) => 200 + 5000 * Math.pow(t / 1.2, 2), 2.5);
  wav("riser.wav", f.map((v, i) => { const t = i / SR; const k = Math.pow(t / 1.2, 2); return (v * 0.8 + Math.sin(2 * Math.PI * (180 + 600 * k) * t) * 0.25) * k; }));
}
// impacto: golpe grave (seno 55 Hz con caída de tono) + ruido corto (0,9 s)
{
  const r = azar(5);
  let fase = 0;
  wav("impacto.wav", Float64Array.from({ length: Math.round(0.9 * SR) }, (_, i) => {
    const t = i / SR;
    fase += (2 * Math.PI * (40 + 90 * Math.exp(-t * 18))) / SR;
    return Math.sin(fase) * Math.exp(-t * 4.5) + (r() * 2 - 1) * Math.exp(-t * 40) * 0.5;
  }));
}

// Grano: 4 cuadros de ruido gris con alfa (se alternan cuadro a cuadro).
function png(nombre, w, h, rgba) {
  const crc = (buf) => { let c = ~0; for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (tipo, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(tipo), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  fs.writeFileSync(path.join(PUB, "fx", nombre), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}
for (let k = 0; k < 4; k++) {
  const r = azar(100 + k);
  const S = 256;
  const b = Buffer.alloc(S * S * 4);
  for (let i = 0; i < S * S; i++) { const v = r() > 0.5 ? 255 : 0; b[i * 4] = b[i * 4 + 1] = b[i * 4 + 2] = v; b[i * 4 + 3] = Math.round(r() * 70); }
  png(`grano-${k}.png`, S, S, b);
}
console.log("Listo:", path.join(PUB, "sfx"), "y", path.join(PUB, "fx"));
