// Deja un video subido listo para que n8n lo programe: guarda la copia final (título, descripción
// con la aclaración de ejemplo, 12 hashtags), respalda la copia original en metricas y marca el job done.
// Uso: node finalizar-video.mjs <job_id> <segundos>. Lee la copia de copias-diciembre.mjs. Nunca imprime la llave.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COPIES, BASE } from "./copias-diciembre.mjs";
const AQUI = path.dirname(fileURLToPath(import.meta.url));
for (const l of fs.readFileSync(path.join(AQUI, ".env"), "utf8").split(/\r?\n/)) {
  const m = l.match(/^([A-Z_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const [job, seg] = process.argv.slice(2);
const c = COPIES[job];
if (!c || !/^\d+$/.test(seg ?? "")) { console.error("Uso: node finalizar-video.mjs <job_id con copia> <segundos>"); process.exit(2); }
const base = `${process.env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1`;
const llave = process.env.SUPABASE_SERVICE_ROLE_KEY;
const H = { Authorization: `Bearer ${llave}`, apikey: llave, "Content-Type": "application/json", Prefer: "return=representation" };
const ACL = "Los datos que se ven en pantalla (precios, tallas, fechas, nombres) son un ejemplo ilustrado.";
const [b] = await (await fetch(`${base}/video_briefs?job_id=eq.${job}&select=id,titulo,descripcion,hashtags,cta,red,cta_keyword,scheduled_at,metricas`, { headers: H })).json();
if (!b) { console.error("No hay brief para ese job"); process.exit(1); }
const metricas = { ...(b.metricas ?? {}),
  copy_original: b.metricas?.copy_original ?? { titulo: b.titulo, descripcion: b.descripcion, hashtags: b.hashtags },
  publicacion: { cta: b.cta, red: b.red, palabra_cta: b.cta_keyword, copy_version: "2026-12-10", programado_at: b.scheduled_at, aclaracion_ejemplo: ACL } };
const hashtags = [...c.tags.slice(0, 3), ...BASE.slice(0, 6), c.tags[3], ...BASE.slice(6)];
const r1 = await fetch(`${base}/video_briefs?id=eq.${b.id}`, { method: "PATCH", headers: H, body: JSON.stringify({ titulo: c.titulo, descripcion: `${c.desc}\n\n${ACL}`, hashtags, metricas }) });
const r2 = await fetch(`${base}/video_jobs?id=eq.${job}`, { method: "PATCH", headers: H, body: JSON.stringify({ output_url: `${job}.mp4`, duration_seconds: Number(seg), status: "done", updated_at: new Date().toISOString() }) });
const [b2] = await (await fetch(`${base}/video_briefs?id=eq.${b.id}&select=estado`, { headers: H })).json();
console.log(JSON.stringify({ job, brief: r1.status, job_status: r2.status, estado: b2?.estado }));
if (!r1.ok || !r2.ok) process.exit(1);
