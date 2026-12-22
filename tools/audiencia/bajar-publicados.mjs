// Baja a datos/mp4/ el MP4 publicado de cada publicación (bucket propio video-renders). Solo lectura; no re-descarga lo que ya está.
import fs from "node:fs"; import path from "node:path"; import { DATOS, leer, llaves, briefDe } from "./lib/base.mjs";
const { U, H } = llaves(), c = leer(path.join(DATOS, "crudo.json")), J = Object.fromEntries(c.jobs.map((j) => [j.id, j]));
fs.mkdirSync(path.join(DATOS, "mp4"), { recursive: true }); const vistos = new Set();
for (const p of c.posts) {
  const { b } = briefDe(p, c.briefs), j = J[b?.job_id]; if (!j?.output_url || vistos.has(j.id)) continue; vistos.add(j.id);
  const f = path.join(DATOS, "mp4", j.id.slice(0, 8) + ".mp4"); if (fs.existsSync(f)) continue;
  const r = await fetch(`${U}/storage/v1/object/video-renders/${j.output_url}`, { headers: H }); if (!r.ok) { console.log("falla", b.titulo, r.status); continue; }
  fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); console.log(j.id.slice(0, 8), (fs.statSync(f).size / 1e6).toFixed(1) + " MB", b.titulo);
}
