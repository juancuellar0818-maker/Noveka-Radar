// Revisión rápida de un storyboard 2.5D: un cuadro al final de cada beat (donde debe leerse lo dicho) en una tira.
//   node cuadros25d.mjs <storyboard.json> [u=0.9]
import fs from "node:fs";
import path from "node:path";
import { renderStill, selectComposition } from "@remotion/renderer";
import { AQUI, chrome, empaquetarPublico, GL } from "./lib/motor.mjs";
const sb = JSON.parse(fs.readFileSync(path.resolve(process.argv[2]), "utf8"));
const u = Number(process.argv[3] ?? 0.9);
const dir = path.join(AQUI, "out", "historia25d", sb.id, "cuadros"); fs.mkdirSync(dir, { recursive: true });
const ws = sb.voz.words.map((w) => ({ ...w, a: w.start + sb.entrada, b: w.end + sb.entrada }));
const fr = sb.beats.map((_, i) => { const x = ws.filter((w) => w.scene === i); return [x[0].a, x[x.length - 1].b]; });
const cortes = fr.map((f, i) => [i ? (fr[i - 1][1] + f[0]) / 2 : 0, i < fr.length - 1 ? (f[1] + fr[i + 1][0]) / 2 : f[1] + sb.cola]);
const serveUrl = await empaquetarPublico({ entryPoint: path.join(AQUI, "src", "historia25d", "index.tsx"), publicDir: path.join(AQUI, "public-historia25d") });
const browserExecutable = await chrome(); const chromiumOptions = { gl: GL };
const comp = await selectComposition({ serveUrl, id: "Historia25D", inputProps: { sb }, chromiumOptions, browserExecutable });
for (let i = 0; i < cortes.length; i++) {
  const [a, b] = cortes[i];
  const frame = Math.min(comp.durationInFrames - 1, Math.round((a + u * (b - a)) * 30));
  await renderStill({ composition: comp, serveUrl, inputProps: { sb }, output: path.join(dir, `b${String(i + 1).padStart(2, "0")}.jpeg`), frame, imageFormat: "jpeg", jpegQuality: 80, scale: 0.3, chromiumOptions, browserExecutable, overwrite: true });
}
console.log(dir);
