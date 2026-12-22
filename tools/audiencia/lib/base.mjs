// Utilidades compartidas. Supabase siempre en SOLO LECTURA; la llave sale del entorno o de tools/render-local/.env y nunca se imprime.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."); // tools/audiencia
export const DATOS = path.join(RAIZ, "datos"); fs.mkdirSync(DATOS, { recursive: true });
export const leer = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
export const norm = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
export function subir(rel) { let d = RAIZ; while (true) { const c = path.join(d, rel); if (fs.existsSync(c)) return c; const p = path.dirname(d); if (p === d) return null; d = p; } }
export function llaves() {
  const env = process.env.NOVEKA_ENV || subir("tools/render-local/.env");
  if (env) for (const l of fs.readFileSync(env, "utf8").split(/\r?\n/)) { const m = l.match(/^([A-Z_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); }
  const U = process.env.SUPABASE_URL?.replace(/\/$/, ""), K = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!U || !K) throw new Error("Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY");
  return { U, H: { apikey: K, Authorization: `Bearer ${K}` } };
}
/** Brief de una publicación: por id o, si falta, por título exacto al inicio del texto (origen "reconstruido"). */
export function briefDe(p, briefs) {
  const a = briefs.find((b) => b.id === p.brief_id); if (a) return { b: a, origen: "registrado" };
  const c = briefs.filter((b) => b.titulo && norm(p.caption).startsWith(norm(b.titulo)));
  return c.length === 1 ? { b: c[0], origen: "reconstruido" } : { b: null, origen: "desconocido" };
}
