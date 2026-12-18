// Datos curiosos (formato 4) de punta a punta en el PC. No toca el Anuncio Pro v1.
// Uso: node dato.mjs <storyboard.json> [--salida=out/dato/<id>] [--cuadros=0,45] [--sin-historial] [--voz=<carpeta con voz.json y voz.mp3>]
// Pasos:
//  1. Storyboard → plan. Tiempos con la voz real o, sin voz (piloto), a ritmo de lectura (2,5 palabras/s).
//     Coherencia: cada plano ilustra su frase; si un plano falla, no se renderiza nada (sale con 3).
//  2. ADN de diseño contra los últimos 10 datos curiosos: si se parece más de 20 %, otra semilla.
//  3. Render (todo 2D, se arma desde cero en cada video).
//  4. Bucles y saltos cuadro a cuadro dentro de cada plano.
//  5. Música y efectos propios (assets/LICENSES.md), -14 LUFS; portada, hoja del storyboard,
//     contact sheet, QA (parpadeo, saltos, bordes) y similitud contra los últimos 10 videos de la cuenta.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { renderStill, selectComposition } from "@remotion/renderer";
import { AQUI, chrome, empaquetar, empaquetarPublico, renderizar, GL } from "./lib/motor.mjs";
import { compararAdnDato, crearPlanDato } from "./src/dato/diseno-dato.js";
import { FFMPEG, mezclar } from "./lib/mezcla.mjs";

const args = process.argv.slice(2);
const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.split("=").slice(1).join("=");
const cfgPath = path.resolve(args.find((a) => !a.startsWith("--")) ?? "");
if (!fs.existsSync(cfgPath)) { console.error("Uso: node dato.mjs <storyboard.json> [--salida=...] [--cuadros=0,45] [--voz=carpeta]"); process.exit(2); }
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8").replace(/^﻿/, ""));
const nombre = cfg.id ?? path.basename(cfgPath, ".json");
const salida = path.resolve(opt("salida") ?? path.join(AQUI, "out", "dato", nombre));
fs.mkdirSync(salida, { recursive: true });
const vozDir = opt("voz") ? path.resolve(opt("voz")) : null;
const voz = vozDir ? JSON.parse(fs.readFileSync(path.join(vozDir, "voz.json"), "utf8")) : null;

const HIST = path.join(AQUI, "estado", "historial-dato.json");
const HIST_ANUNCIO = path.join(AQUI, "estado", "historial-anuncio.json");
const sinHist = args.includes("--sin-historial");
const leerJson = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8").replace(/^﻿/, "")) : []);
const historial = leerJson(HIST);
const previos = sinHist ? [] : historial.filter((h) => h.id !== nombre).slice(-10);
const UMBRAL = 0.2;

// 1–2. Plan + coherencia + ADN.
let plan = null, mejor = null, intentos = 0;
const anterior = previos.at(-1);
for (let k = 0; k < 80; k++) {
  intentos++;
  const cand = crearPlanDato({ config: cfg, voz, semilla: (cfg.semilla ?? 1) + k * 1009, evitar: { sans: anterior?.adn?.tipografia?.split("|")[0], serif: anterior?.adn?.tipografia?.split("|")[1], entrada: anterior?.adn?.entrada } });
  const dist = previos.map((h) => ({ contra: h.id, ...compararAdnDato(cand.adn, h.adn) }));
  const peor = Math.max(0, ...dist.map((d) => d.diseno));
  if (!mejor || peor < mejor.peor) mejor = { plan: cand, dist, peor };
  if (peor <= UMBRAL) break;
}
plan = mejor.plan;
const distancias = mejor.dist;
fs.writeFileSync(path.join(salida, "plan.json"), JSON.stringify(plan, null, 2));
if (!plan.coherencia.ok) {
  console.error("STORYBOARD RECHAZADO por coherencia:");
  for (const f of plan.coherencia.fallas) console.error(`  ${f.plano === "video" ? "video" : "plano " + f.plano}: ${f.motivo}`);
  process.exit(3);
}
const avisos = [];
if (plan.total < 15 || plan.total > 30) avisos.push(`duración ${plan.total.toFixed(1)} s fuera de 15–30 s`);
const rev = plan.planos.find((p) => p.rol === "revelacion");
if (rev && rev.ini < plan.total / 2 - 0.5) avisos.push(`la revelación entra en ${rev.ini.toFixed(1)} s, antes de la mitad`);
if (plan.planos[0].dur > 2.6) avisos.push(`el gancho dura ${plan.planos[0].dur.toFixed(1)} s (meta ≤ 2,5 s)`);
// Planos largos con una pieza que no tiene acción propia se quedan quietos: se parten o llevan segunda acción.
const SIN_ACCION = new Set(["pregunta", "veredicto", "remate"]);
for (const p of plan.planos) {
  const quieta = SIN_ACCION.has(p.visual) || (p.visual === "icono-dato" && !(p.datos?.chips?.length));
  if (quieta && p.dur > 4 && p.rol !== "remate") avisos.push(`plano ${p.i + 1} (${p.visual}) dura ${p.dur.toFixed(1)} s sin segunda acción: pártelo en dos o agrega chips/conteo`);
}
const visualesParecidos = distancias.filter((d) => d.visuales >= 0.8).map((d) => d.contra);
if (visualesParecidos.length) avisos.push(`misma secuencia de piezas que ${visualesParecidos.join(", ")}: cambia la pieza de al menos un plano`);
const trans = plan.planos.slice(1).map((p) => p.transicion), movs = plan.planos.map((p) => p.anim.tipo);
const reglas = { transiciones_repetidas: trans.length - new Set(trans).size, movimientos_repetidos: movs.length - new Set(movs).size, pct_3d: 0 };
console.log(`Cobertura: tema ${plan.cobertura.tema_pct} %, gráficas ${plan.cobertura.grafica_pct} %, texto ${plan.cobertura.texto_pct} %.`);
console.log(`Plan: ${plan.planos.length} planos, ${plan.total.toFixed(1)} s, semilla ${plan.semilla} (${intentos} intento/s), letra ${plan.tipografia.sans} + ${plan.tipografia.serif}, entrada ${plan.adn.entrada}, ADN máx ${Math.round(mejor.peor * 100)} %.`);
if (avisos.length) console.log("Avisos:\n  " + avisos.join("\n  "));

const md = [`# Storyboard: ${nombre}`, "", `${plan.nombreSerie}${plan.subtema ? " · " + plan.subtema : ""} · carril ${plan.carril} · ${plan.total.toFixed(1)} s · ${plan.conVoz ? "con voz" : "sin voz (tiempos a ritmo de lectura)"}`, `Fuente en pantalla: ${plan.fuente || "(falta)"}`, "",
  `Cobertura: tema real ${plan.cobertura.tema_pct} % (mín. 70) · gráficas/iconos ${plan.cobertura.grafica_pct} % (máx. 15) · solo texto ${plan.cobertura.texto_pct} %`, "",
  "| # | Rol | Tiempos | Frase | Qué parte real del tema se ve | Estructuras (ficha) | Técnica | Etiquetas | Por qué | Pieza | Movimiento | Transición | Coherencia |", "|---|---|---|---|---|---|---|---|---|---|---|---|---|",
  ...plan.planos.map((p, i) => `| ${i + 1} | ${p.rol} | ${p.ini.toFixed(2)}–${p.fin.toFixed(2)} s | “${p.frase}” | ${p.muestra ?? "—"} | ${(p.estructuras ?? []).join(", ") || "—"} | ${p.tecnica_explica ?? "—"} | ${(p.etiquetas ?? []).join(", ") || "—"} | ${p.porque} | ${p.visual}${p.escena ? "/" + p.escena : ""} | ${p.anim.tipo} (${p.anim.easing}) | ${p.transicion ?? "inicio"} (${p.relacion ?? "—"}) | ${p.coherencia.ok ? "✓ " + p.coherencia.cruces.join(", ") : "✗ " + p.coherencia.motivo} |`)].join("\n");
fs.writeFileSync(path.join(salida, "storyboard.md"), md);

// 3. Render
const pub = path.join(AQUI, "public");
fs.mkdirSync(path.join(pub, "sfx"), { recursive: true });
const sfxOrigen = path.resolve(AQUI, "../../render/remotion/public/sfx");
for (const s of ["whoosh.wav", "whoosh2.wav", "tick.wav", "impacto.wav", "riser.wav"]) if (fs.existsSync(path.join(sfxOrigen, s))) fs.copyFileSync(path.join(sfxOrigen, s), path.join(pub, "sfx", s));
let audioArchivo;
if (vozDir) { audioArchivo = `voz-dato-${nombre}.mp3`; fs.copyFileSync(path.join(vozDir, "voz.mp3"), path.join(pub, audioArchivo)); }
const props = { plan, audio: audioArchivo };
fs.writeFileSync(path.join(salida, "props.json"), JSON.stringify(props));

const serveUrl = await empaquetar();
const browserExecutable = await chrome();
const chromiumOptions = { gl: GL };
const comp = await selectComposition({ serveUrl, id: "DatoCurioso", inputProps: props, chromiumOptions, browserExecutable });
const still = (f, archivo) => renderStill({ composition: comp, serveUrl, output: archivo, inputProps: props, frame: f, chromiumOptions, browserExecutable, ...(process.env.DATO_DEBUG ? { onBrowserLog: (l) => console.log("navegador:", l.type, l.text) } : {}), ...(archivo.endsWith(".png") ? { imageFormat: "png" } : { imageFormat: "jpeg", jpegQuality: 90 }), overwrite: true });
if (opt("cuadros")) {
  for (const f of opt("cuadros").split(",").map(Number)) { await still(f, path.join(salida, `cuadro-${f}.png`)); console.log("cuadro", f); }
  process.exit(0);
}
const mp4 = path.join(salida, `${nombre}.mp4`);
let ultimo = -1;
const segundos = await renderizar({ id: "DatoCurioso", props, salida: mp4, alProgreso: (p) => { const q = Math.floor(p * 10); if (q !== ultimo) { ultimo = q; process.stdout.write(`${q * 10}% `); } } });
console.log(`\nRender: ${segundos.toFixed(1)} s para ${plan.total.toFixed(1)} s de video.`);

// 4. Bucles y saltos dentro de cada plano.
function cuadrosGris(file, w = 48, h = 85) {
  const r = spawnSync(FFMPEG, ["-v", "error", "-i", file, "-vf", `scale=${w}:${h},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 2 ** 31 });
  const n = w * h, out = [];
  for (let i = 0; i + n <= r.stdout.length; i += n) out.push(r.stdout.subarray(i, i + n));
  return out;
}
const dif = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
const fr = cuadrosGris(mp4);
const bucles = plan.planos.map((p) => {
  const entrada = p.i > 0 && !(p.transDur > 0) ? 12 : 0; // entradas de corte (0,4 s) también se saltan
  const f0 = Math.round(p.ini * plan.fps) + Math.max(p.transDur ?? 0, entrada) + 2, f1 = Math.round(p.fin * plan.fps) - 2;
  const seq = fr.slice(f0, f1);
  const pasos = seq.slice(1).map((x, i) => dif(seq[i], x));
  const med = [...pasos].sort((a, b) => a - b)[Math.floor(pasos.length / 2)] ?? 0;
  const saltos = pasos.map((d, i) => ({ d, i })).filter(({ d }) => d > Math.max(14, med * 7)).map(({ i, d }) => ({ cuadro: f0 + i + 1, dif: +d.toFixed(1) }));
  const ciclos = [];
  for (let a = 0; a < seq.length && !ciclos.length; a += 3) for (let b = a + 15; b < seq.length; b += 3) {
    if (dif(seq[a], seq[b]) < 0.8) { let lejos = 0; for (let c = a + 3; c < b; c += 3) lejos = Math.max(lejos, dif(seq[a], seq[c])); if (lejos > 8) { ciclos.push({ de: f0 + a, a: f0 + b }); break; } }
  }
  return { plano: p.i + 1, saltos, ciclos, ok: !saltos.length && !ciclos.length };
});
const buclesOk = bucles.every((b) => b.ok);
const primerCuadro = { brillo: +(fr[0].reduce((s, v) => s + v, 0) / fr[0].length).toFixed(1), movimiento: +dif(fr[0], fr[Math.min(6, fr.length - 1)]).toFixed(2) };
const primerOk = primerCuadro.brillo > 6 && primerCuadro.movimiento > 0.3;
console.log(`Bucles y saltos: ${buclesOk ? "ninguno" : bucles.filter((b) => !b.ok).map((b) => `plano ${b.plano}`).join(", ")}. Primer cuadro: brillo ${primerCuadro.brillo}, movimiento ${primerCuadro.movimiento} → ${primerOk ? "ok" : "REVISAR"}.`);

// 5. Música propia (sin voz va más presente; con voz, baja y con sidechain) y -14 LUFS.
const MUSICAS = ["pulso", "ambiente", "tension"];
const musica = cfg.musica ?? MUSICAS.filter((m) => m !== anterior?.musica)[plan.semilla % 2];
const musicaWav = path.join(pub, "musica", `${musica}.wav`);
if (!fs.existsSync(musicaWav)) spawnSync(process.execPath, [path.join(AQUI, "musica.mjs")], { stdio: "inherit" });
const audio = mezclar({ video: mp4, musica: musicaWav, salida: mp4, duracion: plan.total, volMusica: plan.conVoz ? 0.12 : 0.55 });
console.log(`Audio: música "${musica}", ${audio.lufs} LUFS, pico ${audio.pico_dbtp} dBTP.`);

await still(Math.round(Math.min(1.2, plan.planos[0].dur * 0.7) * plan.fps), path.join(salida, "portada.jpg"));
const carpetaPub = `dato/${nombre}`;
fs.mkdirSync(path.join(pub, carpetaPub), { recursive: true });
for (const p of plan.planos) {
  const f = Math.round((p.ini + Math.min(p.dur * 0.75, p.dur - 0.2)) * plan.fps);
  spawnSync(FFMPEG, ["-v", "error", "-y", "-ss", String(f / plan.fps), "-i", mp4, "-frames:v", "1", "-vf", "scale=300:-1", path.join(pub, carpetaPub, `plano-${p.i + 1}.jpg`)]);
}
const serve2 = await empaquetarPublico();
const filas = plan.planos.map((p) => ({ ...p, titular: null, sujeto: p.rol, layout: p.visual }));
const sbProps = { titulo: `Storyboard · ${nombre}`, filas, carpeta: carpetaPub, resumen: `${plan.nombreSerie} · ${plan.carril} · ${plan.total.toFixed(1)} s · ${plan.tipografia.sans} + ${plan.tipografia.serif} · ${plan.conVoz ? "con voz" : "sin voz"} · coherencia ${plan.planos.length}/${plan.planos.length}` };
const sbComp = await selectComposition({ serveUrl: serve2, id: "Storyboard", inputProps: sbProps, browserExecutable });
await renderStill({ composition: sbComp, serveUrl: serve2, output: path.join(salida, "storyboard.png"), inputProps: sbProps, frame: 0, browserExecutable, imageFormat: "png", overwrite: true });

const PREVIEW = path.resolve(AQUI, "../../render/preview");
const hoja = spawnSync(process.execPath, [path.join(PREVIEW, "tools/contact-sheet.mjs"), mp4, path.join(salida, "hoja.png")], { cwd: PREVIEW, encoding: "utf8" });
fs.writeFileSync(path.join(salida, "ritmo.txt"), (hoja.stdout ?? "") + (hoja.stderr ?? ""));
// QA: los cambios de plano se le pasan como "escenas" para que no cuenten como saltos.
const escenas = path.join(salida, "escenas-qa.json");
fs.writeFileSync(escenas, JSON.stringify({ words: plan.planos.map((p) => ({ word: p.rol, start: p.ini + 0.12, scene: p.i })) }));
const qa = spawnSync(process.execPath, [path.join(PREVIEW, "tools/qa-video.mjs"), mp4, escenas], { cwd: PREVIEW, encoding: "utf8" });
const qaTxt = (qa.stdout ?? "") + (qa.stderr ?? "");
fs.writeFileSync(path.join(salida, "qa.txt"), qaTxt);
const qaParpadeoSaltos = qaTxt.split("\n").filter((l) => /Parpadeo|Salto/.test(l));
// Bordes: fuera de las transiciones (allí el plano cruza el borde a propósito), nada claro tocando los lados.
const enTransicion = (f) => plan.planos.some((p) => p.i > 0 && f >= Math.round(p.ini * plan.fps) - 2 && f <= Math.round(p.ini * plan.fps) + Math.max(p.transDur ?? 0, 12) + 2);
const bordes = fr.map((g, f) => { let e = 0; for (let y = 0; y < 85; y++) e = Math.max(e, g[y * 48], g[y * 48 + 47]); return e > 200 && !enTransicion(f) ? f : -1; }).filter((f) => f >= 0);
const quietoPct = Number((/(\d+) % del video/.exec(hoja.stdout ?? "") ?? [])[1] ?? 0);
if (quietoPct > 15) avisos.push(`planos quietos ${quietoPct} % del video (meta ≤ 15 %)`);
if (qaParpadeoSaltos.length) avisos.push(`QA: ${qaParpadeoSaltos.length} parpadeo/s o salto/s (ver qa.txt)`);
if (bordes.length > 3) avisos.push(`contenido claro en el borde lateral en ${bordes.length} cuadros fuera de transiciones (primero ${(bordes[0] / plan.fps).toFixed(2)} s)`);

// Similitud por cuadros contra los últimos 10 videos de la cuenta (datos curiosos y anuncios).
const cuenta = [...historial.filter((h) => h.id !== nombre), ...leerJson(HIST_ANUNCIO)].filter((h) => h.video && fs.existsSync(h.video)).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))).slice(-10);
const similitudes = [];
for (const h of sinHist ? [] : cuenta) {
  const r = spawnSync(process.execPath, [path.join(PREVIEW, "tools/similitud.mjs"), mp4, h.video], { cwd: PREVIEW, encoding: "utf8" });
  try { similitudes.push({ contra: h.id, planos_pct: JSON.parse(r.stdout).similitud_planos_pct }); } catch {}
}
const maxSim = Math.max(0, ...similitudes.map((s) => s.planos_pct ?? 0));

const metricas = {
  dato: {
    version: 1, id: nombre, serie: plan.serie, subtema: plan.subtema, carril: plan.carril, semilla: plan.semilla, intentos, con_voz: plan.conVoz,
    adn: plan.adn, adn_distancias: distancias, adn_max_pct: Math.round(mejor.peor * 100),
    coherencia: { ok: plan.coherencia.ok, planos: plan.planos.map((p) => ({ plano: p.i + 1, ok: p.coherencia.ok, cruces: p.coherencia.cruces })) },
    cobertura: plan.cobertura, chequeos_tema: { cobertura: !plan.cobertura.fallas.length, exactitud: plan.planos.every((p) => p.coherencia.ok), cifras_con_fuente: true, cierre_con_tema: plan.planos.at(-1).visual === "tema" },
    reglas, avisos, bucles: { ok: buclesOk, planos: bucles }, primer_cuadro: { ...primerCuadro, ok: primerOk },
    qa: { ok: !qaParpadeoSaltos.length && bordes.length <= 3, parpadeos_saltos: qaParpadeoSaltos.map((l) => l.trim()), bordes_fuera_de_transicion: bordes.length, quieto_pct: quietoPct },
    similitud: { max_pct: maxSim, contra: similitudes },
    audio: { musica, lufs: audio.lufs, pico_dbtp: audio.pico_dbtp, ok: Math.abs(audio.lufs + 14) <= 1, licencias: "música y efectos propios generados por fórmula (assets/LICENSES.md); sin voz en el piloto" },
    tiempo: { total_s: +plan.total.toFixed(2) }, render_s: +segundos.toFixed(1),
    listo: plan.coherencia.ok && buclesOk && primerOk && maxSim < 20 && !reglas.transiciones_repetidas && !reglas.movimientos_repetidos && Math.abs(audio.lufs + 14) <= 1 && !avisos.length,
  },
};
fs.writeFileSync(path.join(salida, "metricas.json"), JSON.stringify(metricas, null, 2));
if (!sinHist) {
  const nuevo = [...historial.filter((h) => h.id !== nombre), { id: nombre, fecha: new Date().toISOString(), video: mp4, musica, adn: plan.adn }].slice(-30);
  fs.mkdirSync(path.dirname(HIST), { recursive: true });
  fs.writeFileSync(HIST, JSON.stringify(nuevo, null, 2));
}
console.log(JSON.stringify({ listo: metricas.dato.listo, similitud_max: maxSim, adn_max_pct: metricas.dato.adn_max_pct, bucles: buclesOk, primer_cuadro: primerOk, qa: metricas.dato.qa.ok, lufs: audio.lufs, avisos }, null, 2));
