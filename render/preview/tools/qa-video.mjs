// Revisión objetiva de un MP4 antes de entregarlo (gratis, local).
// Uso: node tools/qa-video.mjs out/video.mp4 [voz.json]
// Mide, cuadro a cuadro (en miniatura 56×96, escala de grises):
//  1. Parpadeo: el brillo medio baja o sube más de 6 % y vuelve en ≤ 4 cuadros.
//  2. Saltos: cambio grande entre dos cuadros seguidos fuera de un cambio de escena
//     (los cambios de escena se leen de voz.json; sin él, se reportan todos).
//  3. Bordes: contenido claro pegado al borde izquierdo o derecho (algo se sale de cuadro).
// Sale con código 1 si encuentra problemas.
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const [file, vozPath] = process.argv.slice(2);
if (!file) {
  console.error("Uso: node tools/qa-video.mjs <video.mp4> [voz.json]");
  process.exit(2);
}
const Wd = 56, Hd = 96, FPS = 30; // 56: múltiplo de 4, así AVI no rellena filas
const r = spawnSync("npx", ["remotion", "ffmpeg", "-v", "error", "-i", file, "-vf", `scale=${Wd}:${Hd},format=gray`, "-c:v", "rawvideo", "-f", "avi", "-"], { maxBuffer: 1 << 30 });
if (r.status !== 0) {
  console.error(r.stderr.toString());
  process.exit(2);
}
// La versión de ffmpeg que trae Remotion no tiene el formato "rawvideo": se usa AVI sin comprimir
// y se sacan los cuadros de los bloques "00dc"/"00db" (cada uno con Wd*Hd bytes).
const avi = r.stdout;
const parts = [];
const movi = avi.indexOf("movi");
for (let i = movi; i >= 0 && i + 8 <= avi.length; ) {
  const tag = avi.toString("latin1", i, i + 4);
  if (tag === "00dc" || tag === "00db") {
    const size = avi.readUInt32LE(i + 4);
    if (size === Wd * Hd) parts.push(avi.subarray(i + 8, i + 8 + size));
    else if (size === 0 && parts.length) parts.push(parts[parts.length - 1]); // cuadro repetido
    i += 8 + size + (size % 2);
  } else i = avi.indexOf("00d", i + 1);
}
const buf = Buffer.concat(parts);
const n = parts.length;
const mean = [];
const diff = [];
const edge = [];
for (let f = 0; f < n; f++) {
  const o = f * Wd * Hd;
  let s = 0, d = 0, e = 0;
  for (let i = 0; i < Wd * Hd; i++) {
    s += buf[o + i];
    if (f > 0) d += Math.abs(buf[o + i] - buf[o - Wd * Hd + i]);
  }
  for (let y = 0; y < Hd; y++) e = Math.max(e, buf[o + y * Wd], buf[o + y * Wd + Wd - 1]);
  mean.push(s / (Wd * Hd));
  diff.push(f > 0 ? d / (Wd * Hd) : 0);
  edge.push(e);
}

const cuts = new Set();
if (vozPath) {
  const voz = JSON.parse(fs.readFileSync(vozPath, "utf8"));
  let prev = 0;
  for (const w of voz.words) {
    if (w.scene !== prev) {
      const f = Math.round(Math.max(0, w.start - 0.12) * FPS);
      for (let k = f - 3; k <= f + 9; k++) cuts.add(k);
      prev = w.scene;
    }
  }
}

const problems = [];
for (let f = 1; f + 4 < n; f++) {
  const base = mean[f - 1];
  if (base < 4) continue;
  const dev = (mean[f] - base) / base;
  if (Math.abs(dev) > 0.06) {
    const back = [1, 2, 3, 4].some((k) => Math.abs(mean[f + k] - base) / base < 0.02);
    if (back && !cuts.has(f)) problems.push(`Parpadeo en el cuadro ${f} (${(f / FPS).toFixed(2)} s): brillo ${(dev * 100).toFixed(1)} % y vuelve`);
  }
}
for (let f = 1; f < n; f++) {
  if (diff[f] > 14 && !cuts.has(f)) problems.push(`Salto en el cuadro ${f} (${(f / FPS).toFixed(2)} s): cambio ${diff[f].toFixed(1)} fuera de un cambio de escena`);
}
const edgeHits = edge.map((e, f) => (e > 200 ? f : -1)).filter((f) => f >= 0);
if (edgeHits.length > 3) problems.push(`Contenido claro tocando el borde lateral en ${edgeHits.length} cuadros (primero: ${(edgeHits[0] / FPS).toFixed(2)} s)`);

console.log(`QA ${file}: ${n} cuadros, ${(n / FPS).toFixed(2)} s`);
if (problems.length) {
  console.log(`${problems.length} problemas:`);
  for (const p of problems.slice(0, 40)) console.log(" - " + p);
  process.exit(1);
}
console.log("OK: sin parpadeos, saltos ni contenido en los bordes.");
