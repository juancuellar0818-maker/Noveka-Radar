// Prepara el material de revisión visual de un video SIN mandar el video completo:
//   - contact sheet: un cuadro cada 0,5 s con su tiempo, en una cuadrícula (contact.png)
//   - 5 a 6 cuadros clave a resolución completa, uno por plano distinto (clave-<seg>.png)
//   - cortes.json: tiempos de corte detectados y segundos de cada cuadro clave
// Uso: node calidad/extraer-revision.mjs <video.mp4> <carpeta-salida> [--cada 0.5] [--claves 6]
// Solo ffmpeg-static del proyecto. No sube nada a ningún lado.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const FFMPEG = require("ffmpeg-static");

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? Number(args[i + 1]) : d; };
const [video, salida] = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
if (!video || !salida) { console.error("Uso: node calidad/extraer-revision.mjs <video.mp4> <carpeta-salida>"); process.exit(1); }
const CADA = opt("--cada", 0.5), CLAVES = opt("--claves", 6);
fs.mkdirSync(salida, { recursive: true });

function ff(a) {
  const r = spawnSync(FFMPEG, ["-hide_banner", ...a], { encoding: "utf8", maxBuffer: 2 ** 28, windowsHide: true });
  if (r.status !== 0) throw new Error(r.stderr.slice(-1200));
  return r.stderr;
}

// Duración
const info = ff(["-i", video, "-f", "null", "-t", "0.01", "-"]);
const m = info.match(/Duration: (\d+):(\d+):([\d.]+)/);
const dur = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);

// 1. Contact sheet con tiempo impreso (fuente del sistema, sin descargar nada)
const fuente = "C\\:/Windows/Fonts/arialbd.ttf";
const n = Math.ceil(dur / CADA), cols = 10, filas = Math.ceil(n / cols);
ff(["-y", "-i", video, "-vf",
  `fps=${1 / CADA},scale=216:384,drawtext=fontfile='${fuente}':text='%{eif\\:t\\:d}.%{eif\\:mod(t*10\\,10)\\:d}s':x=6:y=6:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6,tile=${cols}x${filas}:padding=4:color=0x202020`,
  "-frames:v", "1", path.join(salida, "contact.png")]);

// 2. Cortes por cambio de escena
const log = ff(["-i", video, "-vf", "select='gt(scene,0.22)',showinfo", "-an", "-f", "null", "-"]);
let cortes = [...log.matchAll(/pts_time:([\d.]+)/g)].map((x) => Number(x[1]));
cortes = cortes.filter((t, i) => i === 0 || t - cortes[i - 1] > 0.6);
const bordes = [0, ...cortes, dur];
const tramos = bordes.slice(0, -1).map((a, i) => ({ ini: a, fin: bordes[i + 1], largo: bordes[i + 1] - a })).filter((t) => t.largo > 0.5);

// 3. Cuadros clave: si junto al video hay plan.json/props.json con planos, se usan esos planos
// (más fiable que la detección: las transiciones animadas no siempre dan un "corte").
// Si no, la mitad de los tramos más largos. Siempre en orden de tiempo.
let planos = null;
for (const f of ["plan.json", "props.json"]) {
  const p = path.join(path.dirname(video), f);
  if (!fs.existsSync(p)) continue;
  const j = JSON.parse(fs.readFileSync(p, "utf8"));
  const pl = j.planos ?? j.plan?.planos;
  if (Array.isArray(pl) && pl.length && pl[0].ini !== undefined) { planos = pl.map((x) => ({ ini: x.ini, fin: x.fin, largo: x.fin - x.ini })); break; }
}
let elegidos = [...(planos ?? tramos)].sort((a, b) => b.largo - a.largo).slice(0, CLAVES);
if (elegidos.length < 5) elegidos = Array.from({ length: CLAVES }, (_, i) => ({ ini: (dur * i) / CLAVES, fin: (dur * (i + 1)) / CLAVES }));
const segs = elegidos.map((t) => +((t.ini + t.fin) / 2).toFixed(2)).sort((a, b) => a - b);
for (const s of segs) ff(["-y", "-ss", String(s), "-i", video, "-frames:v", "1", path.join(salida, `clave-${String(s).replace(".", "_")}.png`)]);

fs.writeFileSync(path.join(salida, "cortes.json"), JSON.stringify({ video: path.resolve(video), duracion: +dur.toFixed(2), cada: CADA, cortes, claves: segs }, null, 2));
console.log(`${path.basename(video)}: ${dur.toFixed(1)} s, ${cortes.length} cortes, claves en ${segs.join(", ")} s → ${salida}`);
