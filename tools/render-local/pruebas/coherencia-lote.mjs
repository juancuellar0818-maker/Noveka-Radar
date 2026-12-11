// Revisa coherencia de los storyboards del lote sin renderizar.
import fs from "node:fs"; import path from "node:path";
import { crearPlan } from "../src/anuncio/diseno.js";
const dir = "storyboards/lote-nichos";
for (const f of process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(dir)) {
  const cfg = JSON.parse(fs.readFileSync(path.join(dir, f.endsWith(".json") ? f : f + ".json"), "utf8"));
  const voz = JSON.parse(fs.readFileSync(path.join(path.resolve(cfg.voz), "voz.json"), "utf8"));
  try {
    const plan = crearPlan({ config: cfg, voz, semilla: cfg.semilla, evitar: {} });
    console.log(f, plan.coherencia.ok ? "OK" : "FALLA", plan.total?.toFixed?.(1), "s, 3D", Math.round(plan.proporcion3d * 100), "%");
    for (const x of plan.coherencia.fallas ?? []) console.log("   plano", x.plano, x.motivo);
  } catch (e) { console.log(f, "ERROR", e.message); }
}
