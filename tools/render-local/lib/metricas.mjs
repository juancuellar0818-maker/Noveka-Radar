// Guarda la semilla y las elecciones del Anuncio Pro 3D en video_briefs.metricas.pro3d (jsonb).
// Lee–mezcla–escribe: conserva todo lo que ya haya en metricas (render3d, métricas de redes…).
// No cambia columnas. Lee la llave de tools/render-local/.env y nunca la imprime.
import fs from "node:fs";
import path from "node:path";
import { AQUI } from "./motor.mjs";

function env() {
  const f = path.join(AQUI, ".env");
  const out = { ...process.env };
  if (fs.existsSync(f)) for (const l of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(l);
    if (m && !out[m[1]]) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

export async function guardarMetricasPro3d(jobId, pro3d, clave = "pro3d") {
  const e = env();
  const url = (e.SUPABASE_URL || "").replace(/\/$/, "");
  const llave = e.SUPABASE_SERVICE_ROLE_KEY || e.SUPABASE_SECRET_KEY || "";
  if (!url || !llave) throw new Error("Falta SUPABASE_URL o la llave en tools/render-local/.env");
  const auth = llave.startsWith("sb_") ? { apikey: llave } : { apikey: llave, Authorization: `Bearer ${llave}` };
  const id = encodeURIComponent(jobId);
  const r = await fetch(`${url}/rest/v1/video_briefs?select=id,metricas&job_id=eq.${id}&limit=1`, { headers: auth });
  if (!r.ok) throw new Error(`leer brief -> ${r.status}`);
  const brief = (await r.json())[0];
  if (!brief) return { guardado: false, motivo: "el trabajo no tiene brief" };
  const metricas = { ...(brief.metricas ?? {}), [clave]: pro3d };
  const w = await fetch(`${url}/rest/v1/video_briefs?id=eq.${brief.id}`, { method: "PATCH", headers: { ...auth, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ metricas }) });
  if (!w.ok) throw new Error(`guardar metricas -> ${w.status}`);
  return { guardado: true, brief: brief.id };
}
