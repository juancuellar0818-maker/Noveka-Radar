// Anuncio Pro (motion graphics) de punta a punta en el PC.
// Uso: node anuncio.mjs <storyboard.json> [--salida=out/anuncio/<nombre>] [--cuadros=0,90] [--sin-historial] [--job=<uuid>] [--mixto]
// --mixto: producción mixta. Los planos "protagonista" (solo el objeto 3D en pantalla) los rueda
//   Blender/Eevee como PNG con alfa (lib/blender.mjs); si Blender falla o se pasa de tiempo o de
//   VRAM, ese plano lo hace three.js como siempre. Los planos "con-interfaz" no cambian.
// Pasos:
//  1. Storyboard → plan con la voz. Chequeo de coherencia (¿la imagen ilustra la frase?): si un
//     plano falla, no se renderiza nada.
//  2. ADN del video (modelos, animaciones, cámaras, transiciones, paleta, layouts) contra los
//     últimos 10: si una parte se parece más de 20 %, se regenera con otra semilla.
//  3. Render en la GPU (cada modelo se arma desde cero en este video; no hay caché).
//  4. Chequeo de bucles y saltos cuadro a cuadro dentro de cada plano.
//  5. Música propia y -14 LUFS, portada, hoja del storyboard, contact sheet, similitud y metricas.json.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { renderStill, selectComposition } from "@remotion/renderer";
import { AQUI, chrome, empaquetar, renderizar, GL } from "./lib/motor.mjs";
import { compararAdn, crearPlan, MOV_2D, MOV_3D } from "./src/anuncio/diseno.js";
import { FFMPEG, mezclar } from "./lib/mezcla.mjs";
import { guardarMetricasPro3d } from "./lib/metricas.mjs";
import { planosBlender } from "./lib/blender.mjs";

const args = process.argv.slice(2);
const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.split("=")[1];
const cfgPath = path.resolve(args.find((a) => !a.startsWith("--")) ?? "");
if (!fs.existsSync(cfgPath)) { console.error("Uso: node anuncio.mjs <storyboard.json> [--salida=...] [--cuadros=0,90]"); process.exit(2); }
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
const nombre = path.basename(cfgPath, ".json");
const salida = path.resolve(opt("salida") ?? path.join(AQUI, "out", "anuncio", nombre));
fs.mkdirSync(salida, { recursive: true });
const vozDir = path.resolve(AQUI, cfg.voz);
const voz = JSON.parse(fs.readFileSync(path.join(vozDir, "voz.json"), "utf8"));
const HIST = path.join(AQUI, "estado", "historial-anuncio.json");
const sinHist = args.includes("--sin-historial");
const historial = fs.existsSync(HIST) ? JSON.parse(fs.readFileSync(HIST, "utf8")) : [];
const previos = sinHist ? [] : historial.filter((h) => h.id !== nombre).slice(-10);
const UMBRAL = 0.2;

// 1–2. Plan + coherencia + ADN contra los últimos 10 (regenera la parte que se parezca).
let plan, intentos = 0, distancias = [];
const anterior = previos.at(-1);
const sal = {};
for (let k = 0; k < 60; k++) {
  intentos++;
  const semilla = cfg.semilla + k * 1009;
  plan = crearPlan({ config: cfg, voz, semilla, evitar: { paleta: anterior?.adn?.paleta, paletas: previos.map((h) => h.adn?.paleta), transiciones: anterior?.adn?.transiciones, sans: anterior?.adn?.tipografia?.split("|")[0], serif: anterior?.adn?.tipografia?.split("|")[1], sal } });
  distancias = previos.map((h) => ({ contra: h.id, ...compararAdn(plan.adn, h.adn) }));
  const peor = (campo) => Math.max(0, ...distancias.map((d) => d[campo]));
  // Modelos: si un modelo se parece, solo ese modelo cambia de sal (el resto del plan se queda).
  let tocaModelo = false;
  for (const d of distancias) for (const [m, v] of Object.entries(d.modelos)) if (v > UMBRAL) { sal[m] = (sal[m] ?? 0) + 1; tocaModelo = true; }
  if (!tocaModelo && peor("animacion") <= UMBRAL && peor("camara") <= UMBRAL && peor("transicion") <= UMBRAL) break;
  if (tocaModelo) k--; // misma semilla del plan, otro modelo
  if (intentos > 200) break;
}
if (!plan.coherencia.ok) {
  console.error("STORYBOARD RECHAZADO por coherencia:");
  for (const f of plan.coherencia.fallas) console.error(`  plano ${f.plano}: ${f.motivo}`);
  fs.writeFileSync(path.join(salida, "plan.json"), JSON.stringify(plan, null, 2));
  process.exit(3);
}
// Reglas internas del video: transiciones y movimientos sin repetir.
const trans = plan.planos.slice(1).map((p) => p.transicion);
const movs = plan.planos.map((p) => p.anim.tipo);
const reglas = {
  transiciones_repetidas: trans.length - new Set(trans).size,
  movimientos_repetidos: movs.length - new Set(movs).size,
  giros_de_producto: movs.filter((m) => m === "giro-revela").length,
  proporcion_3d_pct: Math.round(plan.proporcion3d * 100),
  objetos_3d_por_plano_max: 1,
};
console.log(`Plan: semilla ${plan.semilla} (${intentos} intento/s), paleta ${plan.paleta.clave}, letra ${plan.tipografia.sans} + ${plan.tipografia.serif}, 3D ${reglas.proporcion_3d_pct} %.`);
console.log(`Coherencia: ${plan.planos.length}/${plan.planos.length} planos ilustran su frase.`);
fs.writeFileSync(path.join(salida, "plan.json"), JSON.stringify(plan, null, 2));

// Storyboard en texto (también va como imagen en la hoja).
const md = [`# Storyboard: ${nombre}`, "", `Semilla ${plan.semilla} · paleta ${plan.paleta.clave} · ${plan.tipografia.sans} + ${plan.tipografia.serif} · 3D ${reglas.proporcion_3d_pct} % del tiempo`, "",
  "| # | Tiempos | Frase | Qué se ve y por qué | Técnica | Composición | Movimiento | Transición entra → sale | Coherencia |", "|---|---|---|---|---|---|---|---|---|",
  ...plan.planos.map((p, i) => `| ${i + 1} | ${p.ini.toFixed(2)}–${p.fin.toFixed(2)} s | “${p.frase}” | **${p.visual}**${p.sujeto ? ` (${p.sujeto})` : ""}: ${p.porque} | ${p.tecnica}${p.tecnica !== "2d" ? (p.capa === "protagonista" ? " · protagonista" : " · con interfaz") : ""} | ${p.layout} | ${p.anim.tipo} (${p.anim.easing}) | ${p.transicion ?? "inicio"} → ${plan.planos[i + 1]?.transicion ?? "fin"} | ${p.coherencia.ok ? "✓ " + p.coherencia.cruces.slice(0, 3).join(", ") : "✗ " + p.coherencia.motivo} |`)].join("\n");
fs.writeFileSync(path.join(salida, "storyboard.md"), md);

// 3. Render
const pub = path.join(AQUI, "public");
fs.mkdirSync(path.join(pub, "sfx"), { recursive: true });
const sfxOrigen = path.resolve(AQUI, "../../render/remotion/public/sfx");
for (const s of ["whoosh.wav", "whoosh2.wav", "tick.wav", "impacto.wav", "riser.wav"]) if (fs.existsSync(path.join(sfxOrigen, s))) fs.copyFileSync(path.join(sfxOrigen, s), path.join(pub, "sfx", s));
const vozArchivo = `voz-${nombre}.mp3`;
fs.copyFileSync(path.join(vozDir, "voz.mp3"), path.join(pub, vozArchivo));
// Producción mixta: Blender antes que Remotion (uno a la vez en la GPU, nunca juntos).
let blender = null;
if (args.includes("--mixto")) {
  const t0 = Date.now();
  const informe = await planosBlender(plan, { nombre, pub, trabajo: path.join(salida, "blender") });
  blender = { planos: informe, total_s: +((Date.now() - t0) / 1000).toFixed(1) };
  fs.writeFileSync(path.join(salida, "blender.json"), JSON.stringify(blender, null, 2));
  fs.writeFileSync(path.join(salida, "plan.json"), JSON.stringify(plan, null, 2));
}
const props = { plan, audio: vozArchivo };
fs.writeFileSync(path.join(salida, "props.json"), JSON.stringify(props));

const serveUrl = await empaquetar();
const browserExecutable = await chrome();
const chromiumOptions = { gl: GL };
const comp = await selectComposition({ serveUrl, id: "AnuncioPro", inputProps: props, chromiumOptions, browserExecutable });
const still = (f, archivo) => renderStill({ composition: comp, serveUrl, output: archivo, inputProps: props, frame: f, chromiumOptions, browserExecutable, ...(archivo.endsWith(".png") ? { imageFormat: "png" } : { imageFormat: "jpeg", jpegQuality: 90 }), overwrite: true });

if (opt("cuadros")) {
  for (const f of opt("cuadros").split(",").map(Number)) { await still(f, path.join(salida, `cuadro-${f}.png`)); console.log("cuadro", f); }
  process.exit(0);
}

const mp4 = path.join(salida, `${nombre}.mp4`);
let ultimo = -1;
const segundos = await renderizar({ id: "AnuncioPro", props, salida: mp4, alProgreso: (p) => { const q = Math.floor(p * 10); if (q !== ultimo) { ultimo = q; process.stdout.write(`${q * 10}% `); } } });
console.log(`\nRender: ${segundos.toFixed(1)} s para ${plan.total.toFixed(1)} s de video (${(segundos / plan.total).toFixed(2)} s por segundo).`);

// 4. Bucles y saltos: miniaturas en gris de todos los cuadros.
function cuadrosGris(file, w = 48, h = 85) {
  const r = spawnSync(FFMPEG, ["-v", "error", "-i", file, "-vf", `scale=${w}:${h},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 2 ** 31 });
  const n = w * h, out = [];
  for (let i = 0; i + n <= r.stdout.length; i += n) out.push(r.stdout.subarray(i, i + n));
  return out;
}
const dif = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
const fr = cuadrosGris(mp4);
const bucles = plan.planos.map((p) => {
  const f0 = Math.round(p.ini * plan.fps) + (p.transDur ?? 0) + 2, f1 = Math.round(p.fin * plan.fps) - 2;
  const seq = fr.slice(f0, f1);
  const pasos = seq.slice(1).map((x, i) => dif(seq[i], x));
  const med = [...pasos].sort((a, b) => a - b)[Math.floor(pasos.length / 2)] ?? 0;
  const saltos = pasos.map((d, i) => ({ d, i })).filter(({ d }) => d > Math.max(14, med * 7)).map(({ i, d }) => ({ cuadro: f0 + i + 1, dif: +d.toFixed(1) }));
  // Ciclo: el cuadro vuelve a ser casi idéntico a uno de hace ≥ 0,5 s después de haber cambiado.
  const ciclos = [];
  for (let a = 0; a < seq.length; a += 3) for (let b = a + 15; b < seq.length; b += 3) {
    if (dif(seq[a], seq[b]) < 0.8) {
      let lejos = 0; for (let c = a + 3; c < b; c += 3) lejos = Math.max(lejos, dif(seq[a], seq[c]));
      if (lejos > 8) { ciclos.push({ de: f0 + a, a: f0 + b }); break; }
    }
    if (ciclos.length) break;
  }
  return { plano: p.i + 1, saltos, ciclos, ok: !saltos.length && !ciclos.length };
});
const buclesOk = bucles.every((b) => b.ok);
console.log(`Bucles y saltos: ${buclesOk ? "ninguno" : bucles.filter((b) => !b.ok).map((b) => `plano ${b.plano} (${b.ciclos.length ? "ciclo" : ""}${b.saltos.length ? " salto" : ""})`).join(", ")}`);

// 5. Audio: música propia debajo de la voz y -14 LUFS.
const MUSICAS = ["pulso", "ambiente", "tension"];
const musica = MUSICAS.filter((m) => m !== anterior?.musica)[plan.semilla % 2];
const musicaWav = path.join(pub, "musica", `${musica}.wav`);
if (!fs.existsSync(musicaWav)) spawnSync(process.execPath, [path.join(AQUI, "musica.mjs")], { stdio: "inherit" });
const audio = mezclar({ video: mp4, musica: musicaWav, salida: mp4, duracion: plan.total, volMusica: 0.12 }); // música de fondo baja: acompaña sin distraer (Juan José, 2026-12-10)
console.log(`Audio: música "${musica}", ${audio.lufs} LUFS, pico ${audio.pico_dbtp} dBTP.`);

// Portada, cuadros del storyboard y hoja del storyboard.
await still(Math.round(1.4 * plan.fps), path.join(salida, "portada.jpg"));
const carpetaPub = `anuncio/${nombre}`;
fs.mkdirSync(path.join(pub, carpetaPub), { recursive: true });
for (const p of plan.planos) {
  const f = Math.round((p.ini + Math.min(p.dur * 0.7, p.dur - 0.2)) * plan.fps);
  spawnSync(FFMPEG, ["-v", "error", "-y", "-ss", String(f / plan.fps), "-i", mp4, "-frames:v", "1", "-vf", "scale=300:-1", path.join(pub, carpetaPub, `plano-${p.i + 1}.jpg`)]);
}
const serve2 = await (async () => { const { bundle } = await import("@remotion/bundler"); return bundle({ entryPoint: path.join(AQUI, "src", "index.tsx"), publicDir: pub }); })();
const sbProps = { titulo: `Storyboard · ${nombre}`, filas: plan.planos, carpeta: carpetaPub, resumen: `Semilla ${plan.semilla} · paleta ${plan.paleta.clave} · ${plan.tipografia.sans} + ${plan.tipografia.serif} cursiva · 3D ${reglas.proporcion_3d_pct} % del tiempo · coherencia ${plan.planos.length}/${plan.planos.length}` };
const sbComp = await selectComposition({ serveUrl: serve2, id: "Storyboard", inputProps: sbProps, browserExecutable });
await renderStill({ composition: sbComp, serveUrl: serve2, output: path.join(salida, "storyboard.png"), inputProps: sbProps, frame: 0, browserExecutable, imageFormat: "png", overwrite: true });

const PREVIEW = path.resolve(AQUI, "../../render/preview");
const hoja = spawnSync(process.execPath, [path.join(PREVIEW, "tools/contact-sheet.mjs"), mp4, path.join(salida, "hoja.png")], { cwd: PREVIEW, encoding: "utf8" });
fs.writeFileSync(path.join(salida, "ritmo.txt"), (hoja.stdout ?? "") + (hoja.stderr ?? ""));

const similitudes = [];
for (const h of previos) {
  if (!h.video || !fs.existsSync(h.video)) continue;
  const r = spawnSync(process.execPath, [path.join(PREVIEW, "tools/similitud.mjs"), mp4, h.video], { cwd: PREVIEW, encoding: "utf8" });
  try { similitudes.push({ contra: h.id, planos_pct: JSON.parse(r.stdout).similitud_planos_pct }); } catch {}
}
const maxSim = Math.max(0, ...similitudes.map((s) => s.planos_pct ?? 0));

const metricas = {
  anuncio: {
    version: 2, nicho: cfg.nicho, semilla: plan.semilla, intentos,
    adn: plan.adn,
    adn_distancias: distancias.map((d) => ({ contra: d.contra, modelo: d.modelo_max, modelos: d.modelos, animacion: d.animacion, camara: d.camara, transicion: d.transicion, paleta: d.paleta })),
    coherencia: { ok: plan.coherencia.ok, planos: plan.planos.map((p) => ({ plano: p.i + 1, ok: p.coherencia.ok, cruces: p.coherencia.cruces })) },
    reglas, bucles: { ok: buclesOk, planos: bucles },
    similitud: { max_pct: maxSim, contra: similitudes },
    audio: { musica, lufs: audio.lufs, pico_dbtp: audio.pico_dbtp, ok: Math.abs(audio.lufs + 14) <= 1 },
    tiempo: { total_s: plan.total, pct_3d: reglas.proporcion_3d_pct, pct_2d: 100 - reglas.proporcion_3d_pct },
    render_s: +segundos.toFixed(1),
    produccion: blender ? { modo: "mixta", capas: plan.planos.map((p) => ({ plano: p.i + 1, capa: p.capa, motor: p.blender ? "blender-eevee" : p.tecnica === "2d" ? "2d" : "three.js" })), blender_s: blender.total_s, blender: blender.planos } : { modo: "three.js" },
    listo: plan.coherencia.ok && buclesOk && maxSim < 10 && !reglas.transiciones_repetidas && !reglas.movimientos_repetidos && Math.abs(audio.lufs + 14) <= 1,
  },
};
fs.writeFileSync(path.join(salida, "metricas.json"), JSON.stringify(metricas, null, 2));
if (!sinHist) {
  const nuevo = [...historial.filter((h) => h.id !== nombre), { id: nombre, fecha: new Date().toISOString(), video: mp4, musica, adn: plan.adn }].slice(-30);
  fs.mkdirSync(path.dirname(HIST), { recursive: true });
  fs.writeFileSync(HIST, JSON.stringify(nuevo, null, 2));
}
if (opt("job")) {
  try { console.log("metricas en Supabase:", JSON.stringify(await guardarMetricasPro3d(opt("job"), metricas.anuncio, "anuncio"))); }
  catch (err) { console.log("No se pudo guardar metricas en Supabase:", err.message); }
}
console.log(JSON.stringify({ listo: metricas.anuncio.listo, similitud: maxSim, bucles: buclesOk, pct_3d: reglas.proporcion_3d_pct }, null, 2));
void MOV_2D; void MOV_3D;
