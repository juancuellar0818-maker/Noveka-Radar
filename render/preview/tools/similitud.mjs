// Chequeo de variedad entre dos videos (meta: al menos 80 % distinto, o sea similitud ≤ 20 %).
// Uso: node tools/similitud.mjs <a.mp4> <b.mp4> [config-a.json config-b.json]
// 1. Planos: toma un cuadro cada 0,5 s de cada video, calcula su huella (dHash 64 bits sobre
//    miniatura gris) y su color (promedio RGB de 4×4 zonas), y cuenta qué parte de los cuadros de A
//    tiene un gemelo en B: misma forma Y mismo color. Solo la forma no basta: en fondos oscuros con
//    un objeto al centro, todas las huellas en gris se parecen aunque el video sea otro.
// 2. Piezas y composición (si das las configs de armar.mjs): compara estilos de escena en orden,
//    icono, paleta, semilla, palabras clave y textos de UI.
// Imprime JSON con los porcentajes y "alerta": true si la similitud pasa de 20 %.
import { ffmpeg } from "./ff.mjs";
import fs from "node:fs";

const [a, b, ca, cb] = process.argv.slice(2);
if (!a || !b) {
  console.error("Uso: node tools/similitud.mjs <a.mp4> <b.mp4> [config-a.json config-b.json]");
  process.exit(2);
}
const GW = 9, GH = 8; // dHash: 9×8 → 64 comparaciones horizontales

function cuadros(file) {
  const r = ffmpeg(["-v", "error", "-i", file, "-vf", `scale=${GW * 4}:${GH * 4},format=rgb24`, "-r", "2", "-c:v", "rawvideo", "-f", "avi", "-"], { maxBuffer: 2 ** 30 });
  if (r.status !== 0) throw new Error(r.stderr.toString());
  const size0 = GW * 4 * GH * 4 * 3;
  const avi = r.stdout, out = [];
  for (let i = avi.indexOf("movi"); i >= 0 && i + 8 <= avi.length; ) {
    const tag = avi.toString("latin1", i, i + 4);
    if (tag === "00dc" || tag === "00db") {
      const size = avi.readUInt32LE(i + 4);
      if (size === size0) out.push(avi.subarray(i + 8, i + 8 + size));
      i += 8 + size + (size % 2);
    } else i = avi.indexOf("00d", i + 1);
  }
  return out;
}
// Reduce 36×32 → 9×8 promediando bloques de 4×4 y compara vecinos (dHash). Además, color por zonas.
function huella(rgb) {
  const n = GW * 4 * GH * 4;
  const px = new Float32Array(n);
  for (let i = 0; i < n; i++) px[i] = (rgb[i * 3] + rgb[i * 3 + 1] + rgb[i * 3 + 2]) / 3;
  const color = [];
  for (let zy = 0; zy < 4; zy++) for (let zx = 0; zx < 4; zx++) {
    const s = [0, 0, 0]; let c = 0;
    for (let y = zy * GH; y < (zy + 1) * GH; y++) for (let x = zx * (GW * 4 / 4); x < (zx + 1) * (GW * 4 / 4); x++) { const i = (y * GW * 4 + x) * 3; s[0] += rgb[i]; s[1] += rgb[i + 1]; s[2] += rgb[i + 2]; c++; }
    color.push(s[0] / c, s[1] / c, s[2] / c);
  }
  return { bits: bitsDe(px), color };
}
function bitsDe(px) {
  const m = [];
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    let s = 0;
    for (let a = 0; a < 4; a++) for (let c = 0; c < 4; c++) s += px[(y * 4 + a) * GW * 4 + x * 4 + c];
    m.push(s / 16);
  }
  const bits = [];
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW - 1; x++) bits.push(m[y * GW + x] > m[y * GW + x + 1] ? 1 : 0);
  return bits;
}
const ham = (p, q) => p.reduce((s, v, i) => s + (v !== q[i] ? 1 : 0), 0);
const difColor = (p, q) => p.reduce((s, v, i) => s + Math.abs(v - q[i]), 0) / p.length;
const UMBRAL_COLOR = 10; // de 0–255 en promedio por zona: casi el mismo color

const ha = cuadros(a).map(huella), hb = cuadros(b).map(huella);
const UMBRAL = 8; // de 56 bits: casi el mismo encuadre
const gemelos = ha.filter((h) => hb.some((g) => ham(h.bits, g.bits) <= UMBRAL && difColor(h.color, g.color) <= UMBRAL_COLOR)).length;
const simCuadros = ha.length ? (100 * gemelos) / ha.length : 0;

let simConfig = null, detalle = null;
if (ca && cb) {
  const A = JSON.parse(fs.readFileSync(ca, "utf8")), B = JSON.parse(fs.readFileSync(cb, "utf8"));
  const est = (c) => (c.escenas ?? []).map((e) => e.estilo ?? e.kind);
  const textos = (c) => new Set(JSON.stringify(c.escenas ?? []).match(/"t":"[^"]+"/g) ?? []);
  const jac = (x, y) => { const u = new Set([...x, ...y]); if (!u.size) return 0; let i = 0; for (const v of x) if (y.has(v)) i++; return i / u.size; };
  const ea = est(A), eb = est(B);
  const ordenIgual = ea.filter((e, i) => eb[i] === e).length / Math.max(ea.length, eb.length, 1);
  const partes = {
    orden_de_escenas: ordenIgual,
    icono: (A.estilo?.icono ?? "") === (B.estilo?.icono ?? "") ? 1 : 0,
    paleta: ((A.estilo?.luz1 === B.estilo?.luz1 ? 0.5 : 0) + (A.estilo?.luz2 === B.estilo?.luz2 ? 0.5 : 0)),
    semilla_camara: (A.estilo?.semilla ?? 0) === (B.estilo?.semilla ?? 0) ? 1 : 0,
    palabras_clave: jac(new Set(A.keywords ?? []), new Set(B.keywords ?? [])),
    textos_ui: jac(textos(A), textos(B)),
  };
  // El orden de escenas pesa poco: la estructura hook→problema→giro→prueba→cierre se repite a propósito.
  const pesos = { orden_de_escenas: 0.1, icono: 0.15, paleta: 0.2, semilla_camara: 0.25, palabras_clave: 0.15, textos_ui: 0.15 };
  simConfig = 100 * Object.entries(partes).reduce((s, [k, v]) => s + v * pesos[k], 0);
  detalle = Object.fromEntries(Object.entries(partes).map(([k, v]) => [k, Math.round(v * 100)]));
}
const total = simConfig == null ? simCuadros : 0.6 * simCuadros + 0.4 * simConfig;
const r = {
  a, b,
  similitud_planos_pct: Math.round(simCuadros),
  similitud_piezas_y_composicion_pct: simConfig == null ? null : Math.round(simConfig),
  detalle_composicion_pct: detalle,
  similitud_total_pct: Math.round(total),
  distinto_pct: Math.round(100 - total),
  alerta: total > 20,
  nota: total > 20 ? "Más de 20 % parecido: cambia semilla, paleta, icono o el orden de los planos antes de publicar." : "OK: al menos 80 % distinto.",
};
console.log(JSON.stringify(r, null, 2));
process.exit(r.alerta ? 1 : 0);
