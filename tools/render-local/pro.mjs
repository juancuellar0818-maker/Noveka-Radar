// Anuncio Pro 3D de punta a punta en el PC (fase A).
// Uso: node pro.mjs <config.json> [--salida=out/pro3d/<nombre>] [--cuadros=0,90,300] [--sin-historial] [--job=<uuid de video_jobs>]
//   config: { nicho, semilla, voz: "<carpeta con voz.json y voz.mp3>", keywords, brand, escenas }
// Pasos: 1) elige variación con semilla sin repetir los últimos 10 videos (estado/historial-pro.json),
// 2) arma el guion de planos con los tiempos de la voz, 3) revisa el encuadre cuadro por cuadro
// (si falla, el video NO queda "listo"), 4) renderiza en la GPU con voz y efectos en los cortes,
// 5) portada, contact sheet, similitud contra los últimos 10 y metricas.json.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { renderStill, selectComposition } from "@remotion/renderer";
import { AQUI, chrome, empaquetar, renderizar, GL } from "./lib/motor.mjs";
import { PALETAS } from "./src/pro/catalogo.js";
import { elegir } from "./src/pro/variacion.js";
import { crearPlan } from "./src/pro/plan.js";
import { estadoCuadro } from "./src/pro/escena.js";
import { revisarCuadro } from "./src/pro/encuadre.js";
import { medidas } from "./src/pro/objetos.js";
import { mezclar } from "./lib/mezcla.mjs";
import { guardarMetricasPro3d } from "./lib/metricas.mjs";

const args = process.argv.slice(2);
const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.split("=")[1];
const cfgPath = path.resolve(args.find((a) => !a.startsWith("--")) ?? "");
if (!fs.existsSync(cfgPath)) { console.error("Uso: node pro.mjs <config.json> [--salida=...] [--cuadros=0,90]"); process.exit(2); }
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
const nombre = path.basename(cfgPath, ".json");
const salida = path.resolve(opt("salida") ?? path.join(AQUI, "out", "pro3d", nombre));
fs.mkdirSync(salida, { recursive: true });
const vozDir = path.resolve(AQUI, cfg.voz); // relativa a tools/render-local
const voz = JSON.parse(fs.readFileSync(path.join(vozDir, "voz.json"), "utf8"));
const HIST = path.join(AQUI, "estado", "historial-pro.json");
const historial = fs.existsSync(HIST) ? JSON.parse(fs.readFileSync(HIST, "utf8")) : [];
const sinHist = args.includes("--sin-historial");

// 1. Variación
const previos = historial.filter((h) => h.id !== nombre);
const { eleccion, intentos, contra } = elegir({ nicho: cfg.nicho, semilla: cfg.semilla, historial: sinHist ? [] : previos });
const paleta = PALETAS[eleccion.paleta];
console.log(`Variación: paleta ${eleccion.paleta}, material ${eleccion.material}, hero ${eleccion.hero} (semilla ${eleccion.semilla}, ${intentos} intento(s))`);

// 2. Plan
const plan = crearPlan({ voz, config: cfg, eleccion });

// 3. Chequeo de encuadre (las mismas cuentas que la escena)
const fallas = {}, ejemplos = [];
let malos = 0, exentos = 0;
for (let f = 0; f < plan.cuadros; f++) {
  const e = estadoCuadro(plan, f, medidas);
  if (e.exento) exentos++;
  const fl = revisarCuadro({ ...e, plano: e.plano.plano, rot: e.rel });
  if (fl.length) {
    malos++;
    for (const x of fl) fallas[x] = (fallas[x] ?? 0) + 1;
    if (ejemplos.length < 10) ejemplos.push({ cuadro: f, plano: e.plano.i, sujeto: e.plano.sujeto, fallas: fl });
  }
}
const durs = plan.frases.filter((x) => !x.cta).map((x) => x.fin - x.ini);
const reglas = {
  cuadro0_con_sujeto_mov_y_texto: plan.planos[0].ini === 0 && plan.frases[0].ini === 0,
  planos_de_interfaz: plan.planos.filter((p) => p.interfaz).length,
  etiqueta_ejemplo_planos: plan.planos.filter((p) => p.chat).length,
  frases: plan.frases.length,
  frase_min_s: +Math.min(...durs).toFixed(2),
  frase_max_s: +Math.max(...durs).toFixed(2),
  frases_fuera_de_1_2_a_2_s: durs.filter((d) => d < 1.0 || d > 2.5).length,
  max_caracteres_linea: Math.max(...plan.frases.filter((x) => !x.cta).flatMap((x) => x.lineas.map((l) => l.reduce((s, j) => s + x.palabras[j].w.length + 1, -1)))),
  planos: plan.planos.length,
  movimientos_distintos: new Set(plan.planos.map((p) => p.mov)).size,
  transiciones_distintas: new Set(plan.planos.map((p) => p.transicion).filter(Boolean)).size,
  entradas_texto_distintas: new Set(plan.frases.map((x) => x.entrada)).size,
};
const encuadre = {
  cuadros: plan.cuadros, cuadros_con_falla: malos, cuadros_exentos: exentos, fallas, ejemplos,
  ok: malos === 0 && reglas.planos_de_interfaz <= 1 && reglas.etiqueta_ejemplo_planos <= 1 && reglas.max_caracteres_linea <= 18,
};
fs.writeFileSync(path.join(salida, "encuadre.json"), JSON.stringify({ encuadre, reglas }, null, 2));
console.log(`Encuadre: ${malos} cuadros con falla de ${plan.cuadros} (${exentos} exentos por transición o giro). ${encuadre.ok ? "OK" : "NO LISTO"}`);

// 4. Render (voz + efectos de sonido en los cortes)
const pub = path.join(AQUI, "public");
fs.mkdirSync(path.join(pub, "sfx"), { recursive: true });
const sfxOrigen = path.resolve(AQUI, "../../render/remotion/public/sfx");
for (const s of ["whoosh.wav", "whoosh2.wav", "tick.wav", "impacto.wav", "riser.wav"]) if (fs.existsSync(path.join(sfxOrigen, s))) fs.copyFileSync(path.join(sfxOrigen, s), path.join(pub, "sfx", s));
const vozArchivo = `audio-${nombre}.mp3`;
fs.copyFileSync(path.join(vozDir, "voz.mp3"), path.join(pub, vozArchivo));
const SFX_POR_TRANS = { "whip-pan": "whoosh.wav", "zoom-a-traves": "whoosh2.wav", deslizar: "whoosh.wav", destello: "impacto.wav", "corte-seco": "tick.wav", "barrido-luz": "whoosh2.wav" };
const sfx = plan.planos.filter((p) => p.transicion && SFX_POR_TRANS[p.transicion]).map((p) => ({ f: Math.max(0, Math.round(p.ini * plan.fps) - 2), archivo: `sfx/${SFX_POR_TRANS[p.transicion]}`, vol: 0.16 }));
const iCta = plan.planos.at(-1);
sfx.push({ f: Math.max(0, Math.round(iCta.ini * plan.fps) - 20), archivo: "sfx/riser.wav", vol: 0.12 });
const props = { plan, paleta, material: eleccion.material, hero: eleccion.hero, ligero: args.includes("--ligero"), ejemplo: cfg.brand?.ejemplo ?? "Ejemplo", audio: { voz: vozArchivo, sfx } };
fs.writeFileSync(path.join(salida, "props.json"), JSON.stringify(props));

const serveUrl = await empaquetar();
const browserExecutable = await chrome();
const chromiumOptions = { gl: GL };
const comp = await selectComposition({ serveUrl, id: "AnuncioPro3D", inputProps: props, chromiumOptions, browserExecutable });
const still = async (f, archivo) => renderStill({ composition: comp, serveUrl, output: archivo, inputProps: props, frame: f, chromiumOptions, browserExecutable, ...(archivo.endsWith(".png") ? { imageFormat: "png" } : { imageFormat: "jpeg", jpegQuality: 92 }), overwrite: true });

if (opt("cuadros")) {
  for (const f of opt("cuadros").split(",").map(Number)) { await still(f, path.join(salida, `cuadro-${f}.png`)); console.log("cuadro", f); }
  process.exit(0);
}

const mp4 = path.join(salida, `${nombre}.mp4`);
let ultimo = -1;
const segundos = await renderizar({ id: "AnuncioPro3D", props, salida: mp4, alProgreso: (p) => { const q = Math.floor(p * 10); if (q !== ultimo) { ultimo = q; process.stdout.write(`${q * 10}% `); } } });
console.log(`\nRender: ${segundos.toFixed(1)} s para ${plan.total.toFixed(1)} s de video (${(segundos / plan.total).toFixed(2)} s por segundo).`);
if (segundos > 600) console.log("ALERTA: más de 10 minutos por video. Parar y revisar.");

// Música propia debajo de la voz y volumen final a -14 LUFS (ffmpeg-static del proyecto).
const MUSICAS = ["pulso", "ambiente", "tension"];
const ultimaMusica = previos.at(-1)?.musica;
const musica = MUSICAS.filter((m) => m !== ultimaMusica)[eleccion.semilla % 2];
const musicaWav = path.join(AQUI, "public", "musica", `${musica}.wav`);
if (!fs.existsSync(musicaWav)) spawnSync(process.execPath, [path.join(AQUI, "musica.mjs")], { stdio: "inherit" });
const audio = mezclar({ video: mp4, musica: musicaWav, salida: mp4, duracion: plan.total });
console.log(`Audio: música "${musica}", ${audio.lufs} LUFS, pico ${audio.pico_dbtp} dBTP.`);

// 5. Portada (cuadro del gancho con texto ya entero), hoja de contacto y similitud
const fPortada = Math.min(plan.cuadros - 1, Math.round((plan.frases[0].ini + 0.7) * plan.fps));
await still(fPortada, path.join(salida, "portada.jpg"));
const PREVIEW = path.resolve(AQUI, "../../render/preview");
const hoja = spawnSync(process.execPath, [path.join(PREVIEW, "tools/contact-sheet.mjs"), mp4, path.join(salida, "hoja.png")], { cwd: PREVIEW, encoding: "utf8" });
fs.writeFileSync(path.join(salida, "ritmo.txt"), (hoja.stdout ?? "") + (hoja.stderr ?? ""));

const similitudes = [];
for (const h of previos.slice(-10)) {
  if (!h.video || !fs.existsSync(h.video)) continue;
  const r = spawnSync(process.execPath, [path.join(PREVIEW, "tools/similitud.mjs"), mp4, h.video], { cwd: PREVIEW, encoding: "utf8" });
  try {
    const j = JSON.parse(r.stdout);
    similitudes.push({ contra: h.id, planos_pct: j.similitud_planos_pct, elecciones_pct: contra.find((c) => c.id === h.id)?.similitud ?? null });
  } catch {}
}
// Cuadros "pobres" (quemados o vacíos) del contact sheet: más de 10 % = no listo.
const pobres = ((hoja.stdout ?? "").match(/Cuadros pobres[^:]*:\s*(.*)/)?.[1] ?? "").split(",").filter((x) => /\d/.test(x)).length;
const muestras = Math.round(plan.total * 2);
const maxSim = Math.max(0, ...similitudes.map((s) => Math.max(s.planos_pct ?? 0, s.elecciones_pct ?? 0)));

const metricas = {
  pro3d: {
    version: 1, nicho: cfg.nicho, semilla: eleccion.semilla, intentos,
    elecciones: { paleta: eleccion.paleta, material: eleccion.material, hero: eleccion.hero, objetos: eleccion.objetos, camaras: plan.planos.map((p) => p.mov), transiciones: plan.planos.map((p) => p.transicion), layouts: eleccion.layouts, entradas: plan.frases.map((x) => x.entrada) },
    encuadre: { ok: encuadre.ok, cuadros_con_falla: malos, cuadros: plan.cuadros },
    similitud: { max_pct: maxSim, contra: similitudes },
    audio: { musica, lufs: audio.lufs, pico_dbtp: audio.pico_dbtp, ok: Math.abs(audio.lufs + 14) <= 1 },
    legibilidad: { cuadros_pobres: pobres, de: muestras, ok: pobres <= muestras * 0.1 },
    render_s: +segundos.toFixed(1), duracion_s: +plan.total.toFixed(2),
    listo: encuadre.ok && maxSim <= 20 && pobres <= muestras * 0.1 && Math.abs(audio.lufs + 14) <= 1,
  },
};
fs.writeFileSync(path.join(salida, "metricas.json"), JSON.stringify(metricas, null, 2));
if (!sinHist) {
  const nuevo = [...previos, { id: nombre, fecha: new Date().toISOString(), video: mp4, musica, ...eleccion }].slice(-30);
  fs.mkdirSync(path.dirname(HIST), { recursive: true });
  fs.writeFileSync(HIST, JSON.stringify(nuevo, null, 2));
}
// Con --job=<uuid> se guarda en video_briefs.metricas.pro3d del brief de ese trabajo.
if (opt("job")) {
  try { console.log("metricas en Supabase:", JSON.stringify(await guardarMetricasPro3d(opt("job"), metricas.pro3d))); }
  catch (err) { console.log("No se pudo guardar metricas en Supabase:", err.message); }
}
console.log(JSON.stringify(metricas.pro3d, null, 2));
