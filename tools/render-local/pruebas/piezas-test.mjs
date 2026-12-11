import "../src/anuncio/diseno.js";
import { RECETAS, exportarBlender } from "../src/anuncio/piezas.js";
import { rng } from "../src/anuncio/diseno.js";
for (const [k, r] of Object.entries(RECETAS)) { const m = r.params(rng(7)); const b = r.build(m, 1, { acento: "#5B9BFF" }); const e = exportarBlender(b); const nv = e.partes.reduce((s, p) => s + p.malla.v.length / 3, 0); const an = r.anim(m, 0.5, 3, "objeto-nicho", b); console.log(k, "partes", b.partes.length, "grupos", b.grupos.length, "verts", nv, "json KB", (JSON.stringify(e).length / 1024).toFixed(0), "anim", Object.keys(an).length); }
