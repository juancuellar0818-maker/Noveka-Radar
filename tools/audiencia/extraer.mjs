// Lee de Supabase (SOLO LECTURA) publicaciones, serie de métricas, briefs y guiones, y los deja en datos/ (no se sube a git).
// Uso: node tools/audiencia/extraer.mjs
// Llave: SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY del entorno o de tools/render-local/.env. Nunca se imprime ni se guarda.
// Comentarios con palabra: solo conteos. Nunca textos, autores ni DMs.
import fs from "node:fs"; import path from "node:path"; import { DATOS as OUT, llaves } from "./lib/base.mjs";
const { U, H } = llaves();
async function get(t, q) { const o = []; for (let i = 0; ; i += 1000) {
  const r = await fetch(`${U}/rest/v1/${t}?${q}&limit=1000&offset=${i}`, { headers: H });
  if (!r.ok) throw new Error(`${t} ${r.status}`); const j = await r.json(); o.push(...j); if (j.length < 1000) return o; } }
const [posts, metricas, briefs, jobs, guiones, codigo, cta, cuentas] = await Promise.all([
  get("social_posts", "select=id,platform,external_id,zernio_post_id,url,caption,published_at,duration_seconds,brief_id,link_source&order=published_at.asc,id"),
  get("social_post_metrics", "select=*&order=post_id,captured_at"),
  get("video_briefs", "select=*&order=id"),
  get("video_jobs", "select=id,status,created_at,render_started_at,format_type,duration_seconds,output_url&order=id"),
  get("video_scripts", "select=job_id,version,created_at,script_json,voice_text&order=job_id,version"),
  get("video_code", "select=job_id,version,created_at,render_stack,filename,props_json&order=job_id,version"),
  get("cta_comment_events", "select=platform,keyword,created_at&order=created_at"),
  get("social_account_metrics", "select=platform,day,followers,followers_gained,followers_lost&order=platform,day")]);
const crudo = { extraido_en: new Date().toISOString(), posts, metricas, briefs, jobs, guiones, codigo, cta, cuentas };
fs.writeFileSync(path.join(OUT, "crudo.json"), JSON.stringify(crudo));
console.log(Object.fromEntries(Object.entries(crudo).map(([k, v]) => [k, Array.isArray(v) ? v.length : v])));
