// Material para la revisión ciega: cada video recibe un código al azar (sin "antes"/"después"), una hoja
// de 15 cuadros a tamaño de celular (360 px de ancho, uno cada 2 s) y la medición de movimiento.
// Uso: node calidad/revision-ciega.mjs <salida> <semilla> id1=video1.mp4 id2=video2.mp4 ...
// Escribe <salida>/<codigo>/hoja.png, clave-*.png, movimiento.json y <salida>/_clave-secreta.json (no se le pasa al revisor).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { FFMPEG } from "../lib/mezcla.mjs";

const [salida, semillaTxt, ...pares] = process.argv.slice(2);
let s = Number(semillaTxt) || 1; const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const letras = "BCDFGHJKLMNPQRSTVWXZ".split("").sort(() => azar() - 0.5);
const videos = pares.map((p) => { const [id, f] = p.split("="); return { id, f: path.resolve(f) }; }).sort(() => azar() - 0.5);
fs.mkdirSync(salida, { recursive: true });
const duracion = (f) => Number(/Duration: (\d+):(\d+):([\d.]+)/.exec(spawnSync(FFMPEG, ["-i", f], { encoding: "utf8" }).stderr).slice(1).reduce((a, v, i) => a + Number(v) * [3600, 60, 1][i], 0));
function grises(f) {
  const r = spawnSync(FFMPEG, ["-v", "error", "-i", f, "-vf", "scale=48:85,format=gray", "-f", "rawvideo", "-"], { maxBuffer: 1 << 28 });
  const n = 48 * 85, out = []; for (let i = 0; i + n <= r.stdout.length; i += n) out.push(r.stdout.subarray(i, i + n)); return out;
}
const clave = {};
videos.forEach((v, k) => {
  const cod = `video-${letras[k]}`, dir = path.join(salida, cod); fs.mkdirSync(dir, { recursive: true }); clave[cod] = v;
  const d = duracion(v.f), ts = Array.from({ length: 15 }, (_, i) => Math.min(d - 0.05, i * 2 + 0.2));
  const tmp = ts.map((t, i) => { const o = path.join(dir, `_t${i}.png`); spawnSync(FFMPEG, ["-v", "error", "-y", "-ss", t.toFixed(2), "-i", v.f, "-frames:v", "1", "-vf", `scale=360:640,drawtext=text='${t.toFixed(1)} s':x=10:y=10:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6`, o]); return o; });
  const fc = tmp.map((_, i) => `[${i}]null[v${i}]`).join(";") + ";" + [0, 1, 2].map((r) => tmp.slice(r * 5, r * 5 + 5).map((_, i) => `[v${r * 5 + i}]`).join("") + `hstack=inputs=5[f${r}]`).join(";") + ";[f0][f1][f2]vstack=inputs=3";
  spawnSync(FFMPEG, ["-v", "error", "-y", ...tmp.flatMap((t) => ["-i", t]), "-filter_complex", fc, path.join(dir, "hoja.png")]);
  tmp.forEach((t) => fs.rmSync(t));
  for (const t of [0, d * 0.35, d * 0.62, d * 0.9]) spawnSync(FFMPEG, ["-v", "error", "-y", "-ss", t.toFixed(2), "-i", v.f, "-frames:v", "1", path.join(dir, `clave-${t.toFixed(1).replace(".", "_")}.png`)]);
  // Movimiento: diferencia media entre cuadros (0–255) en gris 48×85.
  const g = grises(v.f), m = g.slice(1).map((x, i) => { let a = 0; for (let j = 0; j < x.length; j++) a += Math.abs(x[j] - g[i][j]); return a / x.length; });
  const srt = [...m].sort((a, b) => a - b), med = srt[Math.floor(m.length / 2)];
  let quieto = 0, run = 0; for (const x of m) { run = x < 0.3 ? run + 1 : 0; if (run === 37) quieto++; }
  fs.writeFileSync(path.join(dir, "movimiento.json"), JSON.stringify({ cuadros: g.length, continuidad_pct: Math.round((100 * m.filter((x) => x >= 0.3).length) / m.length), movimiento_mediano: +med.toFixed(2), picos_sobre_7x_mediana: m.filter((x) => x > 7 * med).length, tramos_quietos_mas_de_1_2s: quieto, por_segundo: Array.from({ length: Math.ceil(m.length / 30) }, (_, i) => +(m.slice(i * 30, i * 30 + 30).reduce((a, b) => a + b, 0) / 30).toFixed(2)) }, null, 1));
});
fs.writeFileSync(path.join(salida, "_clave-secreta.json"), JSON.stringify(clave, null, 2));
console.log(Object.keys(clave).join(", "));
