// CLI de la exploración historias 2.5D (rama explorar/historias-2.5d).
//   node historia25d.mjs prueba            → 3 cuadros fijos de la prueba técnica (Paso 1)
import fs from "node:fs";
import path from "node:path";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { spawn } from "node:child_process";
import { AQUI, chrome, CONCURRENCIA, empaquetarPublico, GL } from "./lib/motor.mjs";

const OUT = path.join(AQUI, "out", "historia25d");
fs.mkdirSync(OUT, { recursive: true });
const PUB = path.join(AQUI, "public-historia25d");
fs.mkdirSync(PUB, { recursive: true });

async function serve() {
  return empaquetarPublico({ entryPoint: path.join(AQUI, "src", "historia25d", "index.tsx"), publicDir: PUB });
}

const cmd = process.argv[2] || "prueba";
const leerSB = (f) => JSON.parse(fs.readFileSync(path.resolve(f), "utf8"));

/** Transpila src/historia25d/reporte.ts con esbuild (viene con Remotion) y lo ejecuta en Node. */
async function hacerReporte(sb) {
  const { build } = await import("esbuild");
  const tmp = path.join(OUT, "_reporte.mjs");
  await build({ entryPoints: [path.join(AQUI, "src", "historia25d", "reporte.ts")], bundle: true, platform: "node", format: "esm", outfile: tmp, logLevel: "error" });
  const { reporte } = await import("file://" + tmp.replace(/\\/g, "/") + "?v=" + Date.now());
  return reporte(sb);
}
if (cmd === "prueba") {
  const serveUrl = await serve();
  const browserExecutable = await chrome();
  const chromiumOptions = { gl: GL };
  for (const toma of [0, 1, 2]) {
    const inputProps = { toma };
    const comp = await selectComposition({ serveUrl, id: "Prueba25D", inputProps, chromiumOptions, browserExecutable });
    const t0 = Date.now();
    const salida = path.join(OUT, `prueba-toma-${toma}.png`);
    await renderStill({ composition: comp, serveUrl, inputProps, output: salida, frame: 40, chromiumOptions, browserExecutable, overwrite: true });
    console.log(`toma ${toma}: ${((Date.now() - t0) / 1000).toFixed(1)} s → ${salida}`);
  }
  for (const hoja of ["vistas", "expresiones"]) {
    const inputProps = { hoja };
    const comp = await selectComposition({ serveUrl, id: "ModelSheet", inputProps, chromiumOptions, browserExecutable });
    const salida = path.join(OUT, `model-sheet-${hoja}.png`);
    await renderStill({ composition: comp, serveUrl, inputProps, output: salida, frame: 0, chromiumOptions, browserExecutable, overwrite: true });
    console.log(`model sheet ${hoja} → ${salida}`);
  }
  process.exit(0);
}

/** Mide la VRAM usada por toda la GPU cada 0,5 s mientras corre `fn` (nvidia-smi, gratis). */
export async function conVram(fn) {
  let max = 0;
  const p = spawn("nvidia-smi", ["--query-gpu=memory.used", "--format=csv,noheader,nounits", "-lms", "500"], { windowsHide: true });
  p.stdout.on("data", (d) => { for (const l of String(d).split(/\r?\n/)) { const v = Number(l.trim()); if (v > max) max = v; } });
  try { return { r: await fn(), vramMaxMB: max }; } finally { p.kill(); }
}

if (cmd === "tiempos") {
  const serveUrl = await serve();
  const browserExecutable = await chrome();
  const chromiumOptions = { gl: GL };
  const variantes = { completo: {}, sin_humo: { humo: false }, sin_particulas: { particulas: false }, sin_sombras: { sombras: false }, sin_post: { post: false } };
  const res = {};
  for (const [nombre, efectos] of Object.entries(variantes)) {
    const inputProps = { toma: 2, efectos };
    const comp = await selectComposition({ serveUrl, id: "Prueba25D", inputProps, chromiumOptions, browserExecutable });
    const t0 = Date.now();
    const { vramMaxMB } = await conVram(() => renderMedia({ composition: { ...comp, durationInFrames: 90 }, serveUrl, inputProps, outputLocation: path.join(OUT, `tiempo-${nombre}.mp4`), codec: "h264", crf: 18, chromiumOptions, browserExecutable, concurrency: CONCURRENCIA, overwrite: true }));
    const s = (Date.now() - t0) / 1000;
    res[nombre] = { segundos_90_cuadros: +s.toFixed(1), seg_por_cuadro: +(s / 90).toFixed(3), vram_max_mb: vramMaxMB };
    console.log(nombre, res[nombre]);
  }
  fs.writeFileSync(path.join(OUT, "tiempos.json"), JSON.stringify(res, null, 2));
  process.exit(0);
}

if (cmd === "storyboard" || cmd === "video") {
  const archivo = process.argv[3];
  if (!archivo) { console.error("Uso: node historia25d.mjs storyboard|video <storyboard.json>"); process.exit(2); }
  const sb = leerSB(archivo);
  const dir = path.join(OUT, sb.id); fs.mkdirSync(dir, { recursive: true });
  const rep = await hacerReporte(sb);
  const serveUrl = await serve();
  const browserExecutable = await chrome();
  const chromiumOptions = { gl: GL };
  const comp = await selectComposition({ serveUrl, id: "Historia25D", inputProps: { sb }, chromiumOptions, browserExecutable });
  if (cmd === "storyboard") {
    // miniaturas reales a 1/3 y 2/3 de cada beat
    const filas = [];
    const { build } = await import("esbuild");
    for (let i = 0; i < rep.beats.length; i++) {
      const b = rep.beats[i];
      const imgs = [];
      for (const u of [1 / 3, 2 / 3]) {
        const frame = Math.min(comp.durationInFrames - 1, Math.round((b.desde + u * (b.hasta - b.desde)) * 30));
        const out = path.join(dir, `mini-${b.id}-${Math.round(u * 3)}.jpeg`);
        await renderStill({ composition: comp, serveUrl, inputProps: { sb }, output: out, frame, imageFormat: "jpeg", jpegQuality: 70, scale: 0.25, chromiumOptions, browserExecutable, overwrite: true });
        imgs.push("data:image/jpeg;base64," + fs.readFileSync(out).toString("base64"));
      }
      const bb = sb.beats[i];
      const exprs = bb.personajes.map((p) => `${p.quien}: ${[p.expr, ...(p.cambios ?? []).filter((c) => c.expr).map((c) => c.expr)].join(" → ")}${p.pose ? " (" + [p.pose, ...(p.cambios ?? []).filter((c) => c.pose).map((c) => c.pose)].join(" → ") + ")" : ""}`).join("; ");
      filas.push({ img: imgs[0], img2: imgs[1], desde: b.desde, hasta: b.hasta, expresiones: exprs });
      console.log(`miniaturas ${b.id}`);
    }
    void build;
    const tabla = await selectComposition({ serveUrl, id: "StoryboardTabla", inputProps: { sb, filas }, chromiumOptions, browserExecutable });
    await renderStill({ composition: tabla, serveUrl, inputProps: { sb, filas }, output: path.join(dir, "storyboard.png"), frame: 0, chromiumOptions, browserExecutable, overwrite: true });
    fs.writeFileSync(path.join(dir, "reporte-storyboard.json"), JSON.stringify(rep, null, 2));
    console.log(JSON.stringify(rep.reglas), "zonas", rep.conteo_zonas, "angulos", rep.conteo_angulos, "mov%", rep.camara_en_movimiento_pct, "quieto max", rep.plano_quieto_mas_largo_s);
    process.exit(0);
  }
  const salida = path.join(dir, `${sb.id}.mp4`);
  const t0 = Date.now();
  const { vramMaxMB } = await conVram(() => renderMedia({ composition: comp, serveUrl, inputProps: { sb, subtitulos: process.argv.includes("--sin-subtitulos") ? false : true }, outputLocation: salida, codec: "h264", crf: 18, chromiumOptions, browserExecutable, concurrency: CONCURRENCIA, overwrite: true,
    onProgress: ({ progress }) => process.stderr.write(`  ${Math.round(progress * 100)} %\r`) }));
  const seg = (Date.now() - t0) / 1000;
  const render = { segundos_render: +seg.toFixed(1), cuadros: comp.durationInFrames, seg_por_cuadro: +(seg / comp.durationInFrames).toFixed(3), vram_max_mb_gpu_total: vramMaxMB, gl: GL, concurrencia: CONCURRENCIA };
  fs.writeFileSync(path.join(dir, "reporte-render.json"), JSON.stringify({ render, ...rep }, null, 2));
  console.log("\n", JSON.stringify(render));
  process.exit(0);
}
