// Compone un video con @remotion/renderer (lo mismo que hace Modal, pero en cualquier PC).
// Uso: node componer.mjs <archivo.tsx> <salida.mp4> '<props JSON>' [--gl=swangle] [--concurrencia=4]
// Con --cuadros=10,200 solo saca esos cuadros en PNG.
// Con --gl=swangle se renderiza por CPU, igual que en Modal (sirve para ver si algo parpadea allá).
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [entrada, salida, propsTxt = "{}", ...resto] = process.argv.slice(2);
const op = Object.fromEntries(resto.map((a) => a.replace(/^--/, "").split("=")));
const inputProps = JSON.parse(propsTxt.startsWith("@") ? fs.readFileSync(propsTxt.slice(1), "utf8") : propsTxt);
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.resolve(entrada), publicDir: path.resolve("public") });
const chromiumOptions = op.gl ? { gl: op.gl } : {};
const browserExecutable = process.env.REMOTION_CHROME || null;
const comp = await selectComposition({ serveUrl, id: "NovekaVideo", inputProps, chromiumOptions, browserExecutable });
const t1 = Date.now();
if (op.cuadros) {
  // Solo cuadros sueltos (revisión rápida sin gastar un render completo): --cuadros=360,450,520 → <salida>-360.png…
  for (const n of op.cuadros.split(",").map(Number)) {
    const out = path.resolve(salida.replace(/\.(mp4|png)$/, "") + `-${n}.png`);
    await renderStill({ composition: comp, serveUrl, frame: n, output: out, inputProps, chromiumOptions, browserExecutable, overwrite: true });
    console.log(out);
  }
  process.exit(0);
}
let ult = -1;
await renderMedia({
  composition: comp, serveUrl, codec: "h264", crf: 23, outputLocation: path.resolve(salida), inputProps, chromiumOptions, browserExecutable,
  concurrency: op.concurrencia ? Number(op.concurrencia) : null, overwrite: true,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== ult) { ult = p; process.stderr.write(`${p * 10}% `); } },
});
const seg = (Date.now() - t1) / 1000;
const mb = fs.statSync(path.resolve(salida)).size / 2 ** 20;
console.log(JSON.stringify({ salida, segundos_empaquetado: +((t1 - t0) / 1000).toFixed(1), segundos_render: +seg.toFixed(1), segundos_video: +(comp.durationInFrames / 30).toFixed(2), s_render_por_s_video: +(seg / (comp.durationInFrames / 30)).toFixed(2), mp4_mb: +mb.toFixed(2), gl: op.gl ?? "por defecto" }));
