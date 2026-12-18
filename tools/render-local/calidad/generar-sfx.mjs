// Efectos de sonido PROPIOS de Noveka (creación propia, sin licencia de terceros): todo sale de
// fórmulas (ruido filtrado, senos con envolventes, reverberación simple), con semilla fija.
// Salida: assets/audio/sfx/propios/<categoria>/<nombre>.wav (mono, 48 kHz, 16 bit, pico -3 dBFS)
// y su entrada en assets/audio/manifest.json (licencia "propia").
// Uso: node calidad/generar-sfx.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, "../../..");
const SALIDA = path.join(RAIZ, "assets/audio/sfx/propios");
const SR = 48000;

function azar(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const N = (s) => Math.round(s * SR);
const ruido = (s, r) => Float64Array.from({ length: N(s) }, () => r() * 2 - 1);
const vacio = (s) => new Float64Array(N(s));

// Biquad con frecuencia variable. tipo: lp | hp | bp
function filtro(x, tipo, frec, q = 0.8) {
  const y = new Float64Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const f = Math.min(SR * 0.45, Math.max(20, typeof frec === "function" ? frec(i / SR, x.length / SR) : frec));
    const w = (2 * Math.PI * f) / SR, al = Math.sin(w) / (2 * q), c = Math.cos(w), a0 = 1 + al;
    let b0, b1, b2;
    if (tipo === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
    else if (tipo === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
    else { b0 = al; b1 = 0; b2 = -al; }
    const v = (b0 * x[i] + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - al) * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
const env = (x, f) => x.map((v, i) => v * f(i / SR, x.length / SR));
const ad = (a, d, curva = 3) => (t, T) => (t < a ? t / a : Math.exp((-(t - a) / Math.max(1e-3, d)) * curva));
const campana = (pico = 0.5) => (t, T) => { const u = t / T; return u < pico ? Math.pow(u / pico, 2) : Math.pow((1 - u) / (1 - pico), 1.6); };
const seno = (s, f, fase = 0) => Float64Array.from({ length: N(s) }, (_, i) => Math.sin(fase + 2 * Math.PI * (typeof f === "function" ? integral(f, i) : f * i / SR)));
const cacheInt = new Map();
function integral(f, i) { // fase acumulada de una frecuencia variable
  let k = cacheInt.get(f); if (!k) { k = { i: 0, acc: 0 }; cacheInt.set(f, k); }
  if (i < k.i) { k.i = 0; k.acc = 0; }
  while (k.i < i) { k.acc += f(k.i / SR) / SR; k.i++; }
  return k.acc;
}
const sumar = (...xs) => { const n = Math.max(...xs.map((x) => x.length)); const y = new Float64Array(n); for (const x of xs) for (let i = 0; i < x.length; i++) y[i] += x[i]; return y; };
const ganar = (x, g) => x.map((v) => v * g);
const retrasar = (x, s) => { const y = new Float64Array(x.length + N(s)); y.set(x, N(s)); return y; };
function reverb(x, mezcla = 0.25, cola = 0.8) { // 4 peines + pasa-todo: sala chica
  const extra = N(cola), y = new Float64Array(x.length + extra);
  const peines = [0.0297, 0.0371, 0.0411, 0.0437].map((d) => ({ d: N(d), g: Math.pow(0.001, d / cola) }));
  const w = new Float64Array(y.length);
  for (const p of peines) { const b = new Float64Array(y.length); for (let i = 0; i < y.length; i++) { b[i] = (i < x.length ? x[i] : 0) + (i >= p.d ? b[i - p.d] * p.g : 0); w[i] += b[i] / 4; } }
  for (let i = 0; i < y.length; i++) y[i] = (i < x.length ? x[i] : 0) * (1 - mezcla) + w[i] * mezcla;
  return y;
}
function fadeOut(x, s = 0.02) { const n = N(s); for (let i = 0; i < n && i < x.length; i++) x[x.length - 1 - i] *= i / n; return x; }

function escribir(rel, x) {
  const n = x.length, b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVE", 8); b.write("fmt ", 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  let pico = 1e-9; for (const v of x) pico = Math.max(pico, Math.abs(v));
  const k = 0.708 / pico; // -3 dBFS
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * k * 32767))), 44 + i * 2);
  const f = path.join(SALIDA, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b);
  return { archivo: path.relative(path.join(RAIZ, "assets/audio"), f).replace(/\\/g, "/"), duracion_s: +(n / SR).toFixed(2) };
}

const r = azar(20261218);
const L = []; // [categoria, nombre, descripcion, fn]
const add = (cat, nombre, desc, uso, fn) => L.push({ cat, nombre, desc, uso, fn });

// Whoosh y barridos (6): ruido con pasabanda que barre; variantes de largo y altura.
[[0.45, 300, 3500, "corto agudo"], [0.6, 200, 2500, "medio"], [0.8, 150, 1800, "largo grave"], [0.35, 500, 5000, "látigo (whip)"], [0.7, 2500, 300, "descendente"], [0.55, 250, 3000, "con cola"]]
  .forEach(([d, f0, f1, desc], k) => add("whoosh", `whoosh-${String(k + 1).padStart(2, "0")}`, `Whoosh ${desc}`, ["transicion"], () => {
    let x = env(filtro(ruido(d, r), "bp", (t, T) => f0 * Math.pow(f1 / f0, t / T), 1.1), campana(0.55));
    return k === 5 ? reverb(x, 0.35, 0.6) : x;
  }));
// Pops y clicks (6)
[[0.09, 900, 300], [0.08, 1300, 500], [0.12, 600, 200], [0.07, 1800, 900]].forEach(([d, f0, f1], k) => add("pops-clicks", `pop-${k + 1}`, "Pop suave (aparición de texto)", ["texto"], () =>
  env(seno(d, (t) => f1 + (f0 - f1) * Math.exp(-t * 60)), ad(0.002, 0.03))));
add("pops-clicks", "click-1", "Click seco", ["interfaz", "texto"], () => env(filtro(ruido(0.03, r), "hp", 2000), ad(0.0005, 0.004)));
add("pops-clicks", "click-2", "Click redondo", ["interfaz"], () => sumar(env(seno(0.04, 2200), ad(0.0005, 0.006)), ganar(env(filtro(ruido(0.04, r), "bp", 4000, 2), ad(0.0005, 0.003)), 0.5)));
// Notificaciones (4): dos o tres tonos tipo campana
[[[880, 1318]], [[1046, 1568]], [[784, 988, 1175]], [[1318, 988]]].forEach(([notas], k) => add("notificaciones", `notificacion-${k + 1}`, "Notificación de mensaje (propia, no imita ninguna app)", ["interfaz", "notificacion"], () => {
  const partes = notas.map((f, j) => retrasar(env(sumar(seno(0.5, f), ganar(seno(0.5, f * 2.01), 0.25), ganar(seno(0.5, f * 3.98), 0.08)), ad(0.003, 0.18)), j * 0.11));
  return reverb(sumar(...partes), 0.2, 0.5);
}));
// Ticks y contadores (5)
[[0.03, 3200], [0.03, 2400], [0.04, 1800]].forEach(([d, f], k) => add("ticks-contadores", `tick-${k + 1}`, "Tick de madera/plástico (cifra que sube)", ["cifra"], () =>
  sumar(env(seno(d, f), ad(0.0003, 0.004)), ganar(env(filtro(ruido(d, r), "bp", f * 1.5, 3), ad(0.0003, 0.003)), 0.6))));
add("ticks-contadores", "contador-subida", "Serie de 12 ticks que acelera y sube de tono", ["cifra"], () =>
  sumar(...Array.from({ length: 12 }, (_, j) => retrasar(env(seno(0.03, 1500 + j * 120), ad(0.0003, 0.004)), 0.9 * (1 - Math.pow(1 - j / 12, 1.6))))));
add("ticks-contadores", "contador-final", "Ding de cifra final", ["cifra", "cierre"], () => reverb(env(sumar(seno(0.7, 1760), ganar(seno(0.7, 2640), 0.3)), ad(0.002, 0.25)), 0.3, 0.7));
// Risers (4)
[[1.0, 200, 2400], [1.5, 150, 3000], [2.0, 100, 4000], [0.8, 400, 5000]].forEach(([d, f0, f1], k) => add("risers", `riser-${k + 1}`, `Riser de ${d} s (antes de una revelación)`, ["revelacion"], () =>
  sumar(env(filtro(ruido(d, r), "bp", (t, T) => f0 * Math.pow(f1 / f0, t / T), 1.4), (t, T) => Math.pow(t / T, 2.2)),
    ganar(env(seno(d, (t) => f0 / 2 + (f1 / 6) * (t / d) ** 2), (t, T) => Math.pow(t / T, 3)), 0.25))));
// Impactos y remates (6)
[[0.9, 55, 0.5], [1.2, 45, 0.7], [0.6, 70, 0.3]].forEach(([d, f, cola], k) => add("impactos-remates", `impacto-${k + 1}`, "Impacto grave con cola (revelación, sello)", ["revelacion", "cierre"], () =>
  reverb(sumar(env(seno(d, (t) => f + 120 * Math.exp(-t * 25)), ad(0.002, 0.25)), ganar(env(filtro(ruido(d, r), "lp", 2500), ad(0.001, 0.04)), 0.6)), 0.3, cola)));
add("impactos-remates", "remate-1", "Remate de cierre: golpe + campana", ["cierre"], () => sumar(env(seno(1.2, (t) => 60 + 80 * Math.exp(-t * 30)), ad(0.002, 0.2)), retrasar(reverb(env(seno(1.0, 1318), ad(0.002, 0.3)), 0.35, 0.9), 0.04)));
add("impactos-remates", "remate-2", "Remate ascendente de dos notas", ["cierre"], () => reverb(sumar(env(seno(0.4, 784), ad(0.002, 0.12)), retrasar(env(seno(0.8, 1175), ad(0.002, 0.3)), 0.14)), 0.3, 0.8));
add("impactos-remates", "sello", "Sello / estampado (veredicto)", ["revelacion"], () => sumar(env(seno(0.35, (t) => 90 + 200 * Math.exp(-t * 40)), ad(0.001, 0.06)), ganar(env(filtro(ruido(0.35, r), "bp", 900, 0.7), ad(0.001, 0.05)), 0.8)));
// Texturas y ambientes (4): loops de 8 s con fundido
add("texturas-ambientes", "ambiente-sala", "Tono de sala muy suave (rellena silencios)", ["ambiente"], () => env(filtro(filtro(ruido(8, r), "lp", 900), "hp", 80), (t, T) => Math.min(1, t / 1, (T - t) / 1)));
add("texturas-ambientes", "ambiente-noche", "Noche: grave suave + grillos sutiles", ["ambiente"], () => sumar(env(filtro(ruido(8, r), "lp", 400), (t, T) => Math.min(1, t, T - t)), ganar(env(seno(8, 4300), (t) => (Math.sin(t * 2 * Math.PI * 14) > 0.6 ? 1 : 0) * (Math.sin(t * 1.3) > 0 ? 0.15 : 0)), 1)));
add("texturas-ambientes", "aire-brillante", "Aire brillante (fondo de dato curioso)", ["ambiente"], () => env(filtro(ruido(8, r), "bp", (t) => 3000 + 1500 * Math.sin(t * 0.8), 2), (t, T) => 0.5 * Math.min(1, t, T - t)));
add("texturas-ambientes", "pulso-grave", "Pulso grave lento (tensión bajo la voz)", ["ambiente"], () => env(seno(8, 48), (t, T) => (0.5 + 0.5 * Math.sin(t * Math.PI * 1.5)) * Math.min(1, t, T - t)));
// UI (5)
add("ui", "ui-tap", "Tap en pantalla", ["interfaz"], () => env(seno(0.05, (t) => 1200 - t * 4000), ad(0.0005, 0.008)));
add("ui", "ui-enviar", "Mensaje enviado (barrido corto)", ["interfaz"], () => env(seno(0.18, (t) => 600 + 2400 * (t / 0.18)), ad(0.003, 0.05)));
add("ui", "ui-escribiendo", "Teclado: 8 toques suaves", ["interfaz"], () => sumar(...Array.from({ length: 8 }, (_, j) => retrasar(env(filtro(ruido(0.02, r), "bp", 3000 + r() * 1500, 2), ad(0.0003, 0.004)), j * 0.09 + r() * 0.03))));
add("ui", "ui-check", "Confirmación (check)", ["interfaz", "cierre"], () => sumar(env(seno(0.12, 1318), ad(0.002, 0.04)), retrasar(env(seno(0.25, 1760), ad(0.002, 0.08)), 0.08)));
add("ui", "ui-error", "Aviso suave de error / problema", ["interfaz"], () => sumar(env(seno(0.15, 330), ad(0.002, 0.06)), retrasar(env(seno(0.2, 262), ad(0.002, 0.08)), 0.12)));
// Transiciones (4)
add("transiciones", "reverso-1", "Swell en reversa (entra al corte)", ["transicion", "revelacion"], () => {
  const x = reverb(env(filtro(ruido(0.6, r), "bp", 1500, 0.9), ad(0.002, 0.15)), 0.5, 0.8); return Float64Array.from(x).reverse();
});
add("transiciones", "zoom-in", "Zoom de escala (sube de tono)", ["transicion"], () => env(sumar(seno(0.7, (t) => 120 * Math.pow(12, t / 0.7)), ganar(filtro(ruido(0.7, r), "bp", (t) => 400 * Math.pow(8, t / 0.7), 2), 0.6)), campana(0.8)));
add("transiciones", "brillo", "Destello brillante (barrido de luz)", ["transicion"], () => reverb(env(sumar(...[2093, 2637, 3136, 4186].map((f, j) => retrasar(env(seno(0.4, f), ad(0.002, 0.1)), j * 0.035))), ad(0.002, 0.3)), 0.4, 0.8));
add("transiciones", "corte-seco", "Corte seco con golpe mínimo", ["transicion"], () => sumar(env(seno(0.12, 80), ad(0.001, 0.03)), ganar(env(filtro(ruido(0.12, r), "hp", 1500), ad(0.0005, 0.01)), 0.5)));

const manifestFile = path.join(RAIZ, "assets/audio/manifest.json");
const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, "utf8")) : { version: 1, musica: [], sfx: [] };
manifest.sfx = manifest.sfx.filter((s) => s.licencia !== "propia");
for (const e of L) {
  const x = fadeOut(e.fn());
  const w = escribir(`${e.cat}/${e.nombre}.wav`, x);
  manifest.sfx.push({ id: `propio/${e.nombre}`, ...w, categoria: e.cat, descripcion: e.desc, usos: e.uso, creador: "Noveka (generado por fórmula, calidad/generar-sfx.mjs)", url: null, licencia: "propia", uso_comercial_redes: true, atribucion: null, verificado: new Date().toISOString().slice(0, 10) });
}
fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
console.log(`${L.length} efectos propios en ${SALIDA}`);
