// Cada video nuevo nace con sus atributos y su predicción. Uso: node tools/audiencia/registrar.mjs <ficha.json> [--cambiar]
// Un campo que no se sabe va como "desconocido", nunca vacío. No guarda métricas ni datos de personas. Escribe tools/audiencia/registro/<id>.json
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process"; import { RAIZ, leer } from "./lib/base.mjs";
export const CAMPOS = ["id", "titulo", "version", "skill", "plataformas", "formato", "carril", "tema", "angulo", "gancho", "gancho_tipo", "cta", "dur_s", "estilo", "voz", "musica", "portada"], CARRILES = ["datos", "historia_pura", "historia_noveka", "anuncio"];
const f = leer(process.argv[2]), falta = CAMPOS.filter((k) => f[k] == null || f[k] === "" || (Array.isArray(f[k]) && !f[k].length));
if (falta.length) { console.error("Faltan campos (usa \"desconocido\" si no se sabe):", falta.join(", ")); process.exit(1); }
if (!CARRILES.includes(f.carril)) { console.error("carril debe ser", CARRILES.join(" | ")); process.exit(1); }
if (!/^[a-z0-9-]+$/.test(f.id)) { console.error("id solo con minúsculas, números y guiones"); process.exit(1); }
const D = path.join(RAIZ, "registro"), out = path.join(D, f.id + ".json"); fs.mkdirSync(D, { recursive: true });
if (fs.existsSync(out) && !process.argv.includes("--cambiar")) { console.error("Ya existe; usa --cambiar"); process.exit(1); }
const ant = fs.existsSync(out) ? leer(out) : null; if (ant?.publicado && JSON.stringify(ant.prediccion) !== JSON.stringify(f.prediccion ?? ant.prediccion)) { console.error("Ya se publicó: la predicción no se cambia después de ver el resultado."); process.exit(1); }
const r = { ...ant, ...f, commit: f.commit || execSync("git rev-parse --short HEAD").toString().trim(), registrado_en: ant?.registrado_en || new Date().toISOString(), estado: f.estado || ant?.estado || "borrador", brief_id: f.brief_id ?? ant?.brief_id ?? null, job_id: f.job_id ?? ant?.job_id ?? null, prediccion: f.prediccion ?? ant?.prediccion ?? null, objeciones: f.objeciones ?? ant?.objeciones ?? [] };
fs.writeFileSync(out, JSON.stringify(r, null, 1)); console.log("registrado", out);
