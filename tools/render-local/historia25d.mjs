// CLI de la exploración historias 2.5D (rama explorar/historias-2.5d).
//   node historia25d.mjs prueba            → 3 cuadros fijos de la prueba técnica (Paso 1)
import fs from "node:fs";
import path from "node:path";
import { renderStill, selectComposition } from "@remotion/renderer";
import { AQUI, chrome, empaquetarPublico, GL } from "./lib/motor.mjs";

const OUT = path.join(AQUI, "out", "historia25d");
fs.mkdirSync(OUT, { recursive: true });
const PUB = path.join(AQUI, "public-historia25d");
fs.mkdirSync(PUB, { recursive: true });

async function serve() {
  return empaquetarPublico({ entryPoint: path.join(AQUI, "src", "historia25d", "index.tsx"), publicDir: PUB });
}

const cmd = process.argv[2] || "prueba";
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
