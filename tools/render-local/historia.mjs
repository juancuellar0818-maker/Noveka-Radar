// Historias ilustradas 2.5D (skill diseno-historias). Uso:
//   node historia.mjs <carpeta> --fichas                 hojas de personaje
//   node historia.mjs <carpeta> --cuadros=0,45|hoja|toma:0.5   cuadros sueltos
//   node historia.mjs <carpeta>                          video mudo (audio: scripts/audio.py)
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { AQUI, GL, chrome } from "./lib/motor.mjs";
import { planear } from "../../.claude/skills/diseno-historias/scripts/plan.mjs";
const args = process.argv.slice(2), opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const leer = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^﻿/, ""));
const dir = path.resolve(args[0]), SKILL = path.resolve(AQUI, "../../.claude/skills/diseno-historias"), v = leer(path.join(dir, "historia.json"));
const vj = opt("voz") && path.join(path.resolve(opt("voz")), "voz.json"), plan = planear(v, vj ? leer(vj) : null); if (plan.errores.length) { console.error("PLAN RECHAZADO:\n  " + plan.errores.join("\n  ")); process.exit(3); }
const salida = path.resolve(opt("salida") ?? path.join(AQUI, "out/historias", v.id)); fs.mkdirSync(salida, { recursive: true });
fs.writeFileSync(path.join(salida, "plan.json"), JSON.stringify(plan, null, 1));
console.log(`Plan: ${plan.tomas.length} tomas, ${plan.total.toFixed(1)} s: ` + plan.tomas.map((e) => `${e.id} ${(e.ini / 30).toFixed(1)}`).join(" | "));
if (args.includes("--plan")) process.exit(0);
const gen = path.join(AQUI, "src", "historia-entrada.gen.tsx");
fs.writeFileSync(gen, `import { registerRoot } from "remotion";\nimport { crear } from "@kit/Video";\nimport { TOMAS } from "@video/tomas";\nimport { Fichas } from "@video/fichas";\nregisterRoot(crear(TOMAS, Fichas));\n`);
const pub = path.join(AQUI, "out", "publico-vacio"); fs.mkdirSync(pub, { recursive: true });
const serveUrl = await bundle({ entryPoint: gen, publicDir: pub, webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, symlinks: false, modules: [path.join(AQUI, "node_modules"), "node_modules"], alias: { ...c.resolve?.alias, "@kit": path.join(SKILL, "kit"), "@video": dir } } }) });
process.on("exit", () => { try { fs.rmSync(serveUrl, { recursive: true, force: true }); } catch {} });
const browserExecutable = await chrome(), chromiumOptions = { gl: GL }, base = { serveUrl, browserExecutable, chromiumOptions };
const log = (l) => (l.type === "error" || l.text.startsWith("QA|")) && console.log(l.text.slice(0, 500));
if (args.includes("--fichas")) {
  const dd = path.join(salida, "fichas"); fs.mkdirSync(dd, { recursive: true });
  for (const quien of (opt("quien") ?? "nidia,octavio,samuel,lucia,gente,manos").split(",")) { const inputProps = { quien }, composition = await selectComposition({ ...base, id: "Fichas", inputProps }); await renderStill({ ...base, composition, inputProps, output: path.join(dd, `${quien}.png`), overwrite: true, onBrowserLog: log }); }
  process.exit(0);
}
const inputProps = { plan, qa: "si" }, composition = await selectComposition({ ...base, id: "Historia", inputProps, onBrowserLog: log }), cu = opt("cuadros");
if (cu) {
  const aC = (x) => { if (!x.includes(":")) return Number(x); const [id, k] = x.split(":"), e = plan.tomas.find((q) => q.id === id); return Math.round(e.ini + e.dur * Number(k)); };
  const lista = cu === "hoja" ? plan.tomas.flatMap((e) => [0.12, 0.5, 0.9].map((k) => Math.round(e.ini + e.dur * k))) : cu === "sb" ? plan.tomas.map((e) => Math.round(e.ini + e.dur * 0.6)) : cu.split(",").map(aC), dd = path.join(salida, "cuadros");
  fs.rmSync(dd, { recursive: true, force: true }); fs.mkdirSync(dd, { recursive: true });
  const t0 = Date.now(); let i = 0; const obrero = async () => { while (i < lista.length) { const f = Math.min(lista[i++], plan.cuadros - 1); await renderStill({ ...base, composition, inputProps, frame: f, output: path.join(dd, `c${String(f).padStart(4, "0")}.png`), overwrite: true, onBrowserLog: log }); } };
  await Promise.all([1, 2, 3, 4].map(obrero)); console.log(`cuadros: ${lista.join(",")} en ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(0);
}
const t0 = Date.now(), mudo = path.join(salida, `${v.id}-mudo.mp4`); let u = -1; const qa = {}, lat = new Set();
for (const canal of [process.stdout, process.stderr]) { const w = canal.write.bind(canal); canal.write = (x, ...r) => { const s = String(x); if (!s.includes("QA|")) return w(x, ...r); for (const [, f, que, d] of s.matchAll(/QA\|(\d+)\|([^|]+)\|([^\x1b\n]*)/g)) { if (que === "latido") lat.add(Number(f)); else (qa[`${que}: ${d.split(" [")[0]}`] ??= { cuadros: [], ej: d }).cuadros.push(Number(f)); } return true; }; }
await renderMedia({ ...base, composition, inputProps, codec: "h264", crf: 16, imageFormat: "jpeg", jpegQuality: 95, outputLocation: mudo, concurrency: Number(opt("hilos") ?? 8), overwrite: true, onProgress: ({ progress }) => { const q = Math.floor(progress * 10); if (q !== u) { u = q; process.stdout.write(`${q * 10}% `); } } });
const seg = (Date.now() - t0) / 1000; fs.writeFileSync(path.join(salida, "render.json"), JSON.stringify({ render_s: +seg.toFixed(1), cuadros: plan.cuadros, total_s: plan.total, latidos: lat.size, qa }));
console.log(`\nRender: ${seg.toFixed(0)} s`); process.exit(0);
