// Renderiza a mano los planos 3D únicos de UN video (sin Supabase). Útil para pruebas.
// Uso: npm run plano -- --config=<config.json del video> --voz=<voz.json> --salida=<carpeta>
//   (config y voz como los usa render/preview/tools/armar.mjs; "plantilla": "pro")
import fs from "node:fs";
import path from "node:path";
import { escenasDesdeVoz, planosDeVideo, renderPlano } from "./lib/planos.mjs";

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, "").split("="); return [k, v.join("=")]; }));
if (!args.config || !args.voz || !args.salida) {
  console.error("Uso: npm run plano -- --config=<config.json> --voz=<voz.json> --salida=<carpeta>");
  process.exit(2);
}
const cfg = JSON.parse(fs.readFileSync(args.config, "utf8"));
const voz = JSON.parse(fs.readFileSync(args.voz, "utf8"));
const escenas = escenasDesdeVoz(voz, cfg.escenas.map((e) => e.estilo));
const planos = planosDeVideo(escenas, cfg.estilo ?? {});
fs.mkdirSync(args.salida, { recursive: true });
const informe = [];
for (const p of planos) {
  process.stderr.write(`Plano ${p.id} (${p.segundos} s)... `);
  const r = await renderPlano(p, path.resolve(args.salida));
  const mb = fs.statSync(r.salida).size / 2 ** 20;
  console.error(`${r.segundos_render} s de render, ${mb.toFixed(1)} MB`);
  informe.push({ id: p.id, segundos_video: p.segundos, segundos_render: r.segundos_render, s_render_por_s_video: +(r.segundos_render / p.segundos).toFixed(2), mb: +mb.toFixed(2), archivo: r.salida, props: p.props });
}
console.log(JSON.stringify(informe, null, 2));
