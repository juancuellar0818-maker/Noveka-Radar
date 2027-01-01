// Datos curiosos, estilo vectorial (skill diseno-datos). Uso:
//   node vector.mjs <carpeta del video> [--voz=<carpeta con voz.json y voz.mp3>] [--cuadros=0,45 | hoja | escena:0.5] [--salida=out/vector/<id>]
// Con --cuadros solo saca cuadros sueltos. Sin él renderiza el video mudo; el audio y la QA van en vector-cierre.mjs.
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { AQUI, GL, chrome } from "./lib/motor.mjs";
import { planear } from "../../.claude/skills/diseno-datos/scripts/plan.mjs";

const args = process.argv.slice(2), opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const leer = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^﻿/, ""));
const dir = path.resolve(args[0]), SKILL = path.resolve(AQUI, "../../.claude/skills/diseno-datos");
const v = leer(path.join(dir, "video.json")), tk = leer(path.join(SKILL, "tokens.json")), vozDir = opt("voz") ? path.resolve(opt("voz")) : null;
const plan = planear(v, vozDir ? leer(path.join(vozDir, "voz.json")) : null, tk);
if (plan.errores.length) { console.error("PLAN RECHAZADO:\n  " + plan.errores.join("\n  ")); process.exit(3); }
if (plan.marca && plan.escenas.at(-1).id !== "menu") console.warn("AVISO: los videos de datos para las redes de Noveka terminan con la escena \"menu\" (references/final-menu.md). Para el canal personal, usa \"marca\": false.");
const salida = path.resolve(opt("salida") ?? path.join(AQUI, "out/vector", v.id));
fs.mkdirSync(salida, { recursive: true });
fs.writeFileSync(path.join(salida, "plan.json"), JSON.stringify(plan, null, 1));
console.log(`Plan: ${plan.escenas.length} escenas, ${plan.total.toFixed(1)} s, ${plan.conVoz ? "voz real" : "tiempos estimados"}: ` + plan.escenas.map((e) => `${e.id} ${(e.ini / 30).toFixed(1)}`).join(" | "));

// Prueba negativa de las pruebas: ensancha un título para comprobar que "fuera-de-zona" salta.
if (args.includes("--sabotear")) plan.grupos[0].lineas[0][0].w = "PALABRADEMASIADOLARGAPARACABER";

const gen = path.join(AQUI, "src", "vector-entrada.gen.tsx");
fs.writeFileSync(gen, `import { registerRoot } from "remotion";\nimport { crear } from "@kit/Video";\nimport { ESCENAS } from "@video/escenas";\nregisterRoot(crear(ESCENAS));\n`);
const pub = path.join(AQUI, "out", "publico-vacio"); fs.mkdirSync(pub, { recursive: true });
const serveUrl = await bundle({
  entryPoint: gen, publicDir: pub,
  webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, modules: [path.join(AQUI, "node_modules"), "node_modules"], alias: { ...c.resolve?.alias, "@kit": path.join(SKILL, "kit"), "@video": dir } } }),
});
process.on("exit", () => { try { fs.rmSync(serveUrl, { recursive: true, force: true }); } catch {} });
const browserExecutable = await chrome(), chromiumOptions = { gl: GL }, inputProps = { plan, qa: args.includes("--sin-titulo") ? "sin-titulo" : "si" }; // Remotion usa las props resueltas en selectComposition
const composition = await selectComposition({ onBrowserLog: (l) => l.type === "error" && console.log("NAVEGADOR:", l.text.slice(0, 300)), serveUrl, id: "DatoVectorial", inputProps, browserExecutable, chromiumOptions });

const cu = opt("cuadros");
if (cu) {
  const aCuadro = (x) => { if (!x.includes(":")) return Number(x); const [id, k] = x.split(":"), e = plan.escenas.find((q) => q.id === id); return Math.round(e.ini + e.dur * Number(k)); };
  const lista = cu === "hoja" ? plan.escenas.flatMap((e) => [0.3, 0.62, 0.93].map((k) => Math.round(e.ini + e.dur * k))) : cu.split(",").map(aCuadro);
  const dd = path.join(salida, "cuadros"); fs.rmSync(dd, { recursive: true, force: true }); fs.mkdirSync(dd, { recursive: true });
  // de a 4 cuadros a la vez: una hoja completa sale en menos de la mitad del tiempo
  const cola = [...new Set(lista)], uno = async () => { for (let f; (f = cola.shift()) !== undefined; ) await renderStill({ onBrowserLog: (l) => l.type === "error" && !l.text.includes("|latido|") && console.log("NAVEGADOR:", l.text.slice(0, 300)), composition, serveUrl, output: path.join(dd, `c${String(f).padStart(4, "0")}.png`), inputProps, frame: Math.min(f, plan.cuadros - 1), chromiumOptions, browserExecutable, imageFormat: "png", overwrite: true }); };
  await Promise.all([1, 2, 3, 4].map(uno));
  console.log("cuadros:", lista.join(",")); process.exit(0);
}
const t0 = Date.now(), mudo = path.join(salida, `${v.id}-mudo.mp4`); let u = -1; const qa = {}, latidos = new Set();
// renderMedia 4.0.242 no llama onBrowserLog: las líneas QA| se leen (y se callan) en la salida del proceso.
for (const canal of [process.stdout, process.stderr]) {
  const w = canal.write.bind(canal);
  canal.write = (x, ...r) => {
    const txt = String(x); if (!txt.includes("QA|")) return w(x, ...r);
    for (const [, f, que, d] of txt.matchAll(/QA\|(\d+)\|([^|]+)\|([^\x1b\n]*)/g)) {
      if (que === "latido") latidos.add(Number(f)); else { const k = `${que}: ${d.split(" [")[0].split(" (")[0]}`; (qa[k] ??= { cuadros: [], ej: d }).cuadros.push(Number(f)); }
    }
    return true;
  };
}
await renderMedia({
  composition, serveUrl, codec: "h264", crf: 16, imageFormat: "jpeg", jpegQuality: 95, outputLocation: mudo, inputProps, browserExecutable, chromiumOptions, concurrency: 8, overwrite: true,
  onProgress: ({ progress }) => { const q = Math.floor(progress * 10); if (q !== u) { u = q; process.stdout.write(`${q * 10}% `); } },
});
const seg = (Date.now() - t0) / 1000;
fs.writeFileSync(path.join(salida, "render.json"), JSON.stringify({ render_s: +seg.toFixed(1), cuadros: plan.cuadros, total_s: plan.total, latidos: latidos.size, qa }));
console.log(`\nRender: ${seg.toFixed(0)} s`);
process.exit(0);
