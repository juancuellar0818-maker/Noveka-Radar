// Prueba rápida: rueda en Blender algunos cuadros de los planos protagonistas de un plan ya hecho
// y saca, para cada uno, el cuadro de three.js solo y el compuesto (fondo three.js + Blender).
// Uso: node blender-pro/prueba.mjs <plan.json> <carpeta> [cuadros=0,40,80]
import fs from "node:fs";
import path from "node:path";
import { renderStill, selectComposition } from "@remotion/renderer";
import { planosBlender } from "../lib/blender.mjs";
import { AQUI, chrome, empaquetar, GL } from "../lib/motor.mjs";
import { capaDe } from "../src/anuncio/diseno.js";
const [planPath, carpeta, cuadros = "0,40,80"] = process.argv.slice(2);
const plan = JSON.parse(fs.readFileSync(planPath, "utf8"));
for (const p of plan.planos) p.capa ??= capaDe(p);
const solo = cuadros.split(",").map(Number);
const salida = path.resolve(carpeta);
const inf = await planosBlender(plan, { nombre: "prueba", pub: path.join(AQUI, "public"), trabajo: salida, solo });
console.log(JSON.stringify(inf));
const serveUrl = await empaquetar(); const browserExecutable = await chrome();
const sin = JSON.parse(JSON.stringify(plan)); for (const p of sin.planos) delete p.blender;
for (const p of plan.planos.filter((q) => q.blender)) for (const i of solo) {
  if (i >= p.blender.cuadros) continue;
  const frame = Math.round(p.ini * plan.fps) + i;
  for (const [tag, pl] of [["threejs", sin], ["mixto", plan]]) {
    const inputProps = { plan: pl };
    const composition = await selectComposition({ serveUrl, id: "AnuncioPro", inputProps, chromiumOptions: { gl: GL }, browserExecutable });
    await renderStill({ composition, serveUrl, output: path.join(salida, `p${p.i + 1}-${i}-${tag}.png`), inputProps, frame, chromiumOptions: { gl: GL }, browserExecutable, imageFormat: "png", overwrite: true });
  }
  console.log("still", p.i + 1, i);
}
