// Fase 1C: worker local. Busca en Supabase los videos "Anuncio Pro" que necesitan planos 3D únicos,
// los renderiza en la RTX 4060 con la duración exacta de la voz, los sube a Storage y deja el trabajo
// listo para que Modal componga el video final.
//
// Uso:  npm run worker -- --una-vez     procesa lo pendiente y termina (modo manual)
//       npm run worker                  se queda revisando cada 60 s (Ctrl+C para salir limpio)
//       npm run worker -- --simular     muestra qué haría, sin renderizar ni escribir nada
//
// Configuración: archivo tools/render-local/.env (NUNCA va a git; ver README):
//   SUPABASE_URL=https://<proyecto>.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY=<llave secreta>        (o SUPABASE_SECRET_KEY=sb_secret_...)
//
// Qué toca (y qué no):
//  - Lee video_jobs, video_code (props_json) y video_briefs. No cambia columnas ni crea tablas.
//  - Sube los planos a un bucket que YA existe: video-renders/planos3d/<job_id>/<gancho|giro>.mp4
//    (acepta video/mp4; no se crea ningún bucket).
//  - Escribe el estado en video_briefs.metricas.render3d (jsonb, sin borrar lo demás que haya en metricas).
//  - Si el trabajo ya tenía audio (estado audio_uploaded), Modal lo toma solo: su revisión cada 15 min
//    compone en cuanto ve los planos en Storage. No toca el flujo n8n de publicación.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { AQUI } from "./lib/motor.mjs";
import { planosDeVideo, renderPlano } from "./lib/planos.mjs";

const args = new Set(process.argv.slice(2));
const UNA_VEZ = args.has("--una-vez");
const SIMULAR = args.has("--simular");
const ESPERA_S = 60;
const MAX_INTENTOS = 3;
const ESPERAS_REINTENTO_MIN = [1, 5, 15];
const PRESUPUESTO = { vramLibreMinMb: 4500, ramLibreMinGb: 3 }; // la escena usa ~3,8 GB de VRAM con 4 pestañas
const BUCKET = "video-renders";

// ── Registro en archivo ──
const LOGS = path.join(AQUI, "logs");
const ESTADO = path.join(AQUI, "estado");
fs.mkdirSync(LOGS, { recursive: true });
fs.mkdirSync(ESTADO, { recursive: true });
const logFile = () => path.join(LOGS, `worker-${new Date().toISOString().slice(0, 10)}.log`);
function log(...m) {
  const linea = `[${new Date().toISOString()}] ${m.join(" ")}`;
  console.error(linea);
  fs.appendFileSync(logFile(), linea + "\n");
}

// ── .env local (sin dependencias). Nunca se imprime una llave. ──
function cargarEnv() {
  const f = path.join(AQUI, ".env");
  if (!fs.existsSync(f)) return;
  for (const l of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(l);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
cargarEnv();
const URL_SB = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const LLAVE = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "";
if (!URL_SB || !LLAVE) {
  console.error("Falta configurar tools/render-local/.env con SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (ver README, sección 5).");
  process.exit(2);
}
// Llaves nuevas (sb_secret_) van solo en "apikey"; las JWT viejas también como Bearer.
const AUTH = LLAVE.startsWith("sb_") ? { apikey: LLAVE } : { apikey: LLAVE, Authorization: `Bearer ${LLAVE}` };

async function sb(ruta, { method = "GET", body, headers = {} } = {}) {
  const r = await fetch(`${URL_SB}${ruta}`, { method, headers: { ...AUTH, ...(body && !(body instanceof Buffer) ? { "Content-Type": "application/json" } : {}), ...headers }, body: body instanceof Buffer ? body : body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${ruta.split("?")[0]} -> ${r.status} ${(await r.text()).slice(0, 300)}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

// ── Estado local de la cola (reintentos) ──
const colaPath = path.join(ESTADO, "cola.json");
const cola = fs.existsSync(colaPath) ? JSON.parse(fs.readFileSync(colaPath, "utf8")) : {};
const guardarCola = () => fs.writeFileSync(colaPath, JSON.stringify(cola, null, 2));

// ── Presupuesto de memoria ──
const vramLibreMb = () => new Promise((res) => execFile("nvidia-smi", ["--query-gpu=memory.free", "--format=csv,noheader,nounits"], { timeout: 4000, windowsHide: true }, (e, so) => res(e ? null : Number(String(so).split(/\r?\n/)[0]))));
async function hayMemoria() {
  const ram = os.freemem() / 2 ** 30;
  const vram = await vramLibreMb();
  if (ram < PRESUPUESTO.ramLibreMinGb) return `RAM libre ${ram.toFixed(1)} GB (< ${PRESUPUESTO.ramLibreMinGb})`;
  if (vram != null && vram < PRESUPUESTO.vramLibreMinMb) return `VRAM libre ${vram} MB (< ${PRESUPUESTO.vramLibreMinMb})`;
  return null;
}

// ── Apagado limpio: termina el plano en curso y sale ──
let parar = false;
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { if (parar) process.exit(130); parar = true; log("Apagando: termino el plano en curso y salgo (Ctrl+C otra vez para forzar)."); });

/** Trabajos pendientes: código "pro" con planos por hacer, en code_ready o audio_uploaded. */
async function pendientes() {
  const jobs = await sb(`/rest/v1/video_jobs?select=id,status,updated_at&status=in.(code_ready,audio_uploaded)&order=created_at.asc&limit=50`);
  const out = [];
  for (const j of jobs) {
    const code = (await sb(`/rest/v1/video_code?select=version,props_json&job_id=eq.${j.id}&order=version.desc&limit=1`))[0];
    const pj = code?.props_json;
    if (!pj || pj.plantilla !== "pro" || !Array.isArray(pj.escenas_seg)) continue;
    const brief = (await sb(`/rest/v1/video_briefs?select=id,metricas,scheduled_at&job_id=eq.${j.id}&limit=1`))[0] ?? null;
    const r3 = brief?.metricas?.render3d;
    if (r3?.estado === "listo" && r3?.code_version === code.version) continue;
    out.push({ job: j, version: code.version, props: pj, brief });
  }
  return out;
}

async function marcarBrief(brief, datos) {
  if (!brief) return;
  // Leer–mezclar–escribir: se conserva todo lo que ya había en metricas.
  const actual = (await sb(`/rest/v1/video_briefs?select=metricas&id=eq.${brief.id}`))[0]?.metricas ?? {};
  await sb(`/rest/v1/video_briefs?id=eq.${brief.id}`, { method: "PATCH", body: { metricas: { ...actual, render3d: { ...(actual.render3d ?? {}), ...datos } } }, headers: { Prefer: "return=minimal" } });
}

async function procesar(p) {
  const id = p.job.id;
  const c = (cola[id] ??= { intentos: 0, proximo: 0 });
  if (Date.now() < c.proximo) return "espera";
  const planos = planosDeVideo(p.props.escenas_seg, p.props.estilo ?? {});
  if (!planos.length) return "sin-planos";
  if (SIMULAR) {
    log(`[simular] ${id}: ${planos.map((x) => `${x.id} ${x.segundos}s`).join(", ")}`);
    return "simulado";
  }
  const falta = await hayMemoria();
  if (falta) { log(`${id}: espero, ${falta}. Cierra juegos o editores de video.`); return "espera"; }
  c.intentos++;
  guardarCola();
  const carpeta = path.join(AQUI, "out", "planos", id);
  fs.mkdirSync(carpeta, { recursive: true });
  try {
    await marcarBrief(p.brief, { estado: "renderizando", desde: new Date().toISOString(), code_version: p.version });
    const hechos = {};
    let total = 0;
    for (const pl of planos) {
      if (parar) throw new Error("apagado");
      log(`${id}: renderizando ${pl.id} (${pl.segundos} s)...`);
      const r = await renderPlano(pl, carpeta);
      total += r.segundos_render;
      const ruta = `planos3d/${id}/${pl.id}.mp4`;
      await sb(`/storage/v1/object/${BUCKET}/${ruta}`, { method: "POST", body: fs.readFileSync(r.salida), headers: { "Content-Type": "video/mp4", "x-upsert": "true" } });
      hechos[pl.id] = { ruta, segundos: pl.segundos, segundos_render: r.segundos_render, mb: +(fs.statSync(r.salida).size / 2 ** 20).toFixed(2) };
      log(`${id}: ${pl.id} listo en ${r.segundos_render} s y subido a ${BUCKET}/${ruta}`);
    }
    await marcarBrief(p.brief, { estado: "listo", listo_en: new Date().toISOString(), code_version: p.version, planos: hechos, segundos_render_total: +total.toFixed(1), equipo: os.cpus()[0]?.model?.trim() });
    if (!p.brief) log(`${id}: este trabajo no tiene brief; Modal igual verá los planos en Storage.`);
    delete cola[id];
    guardarCola();
    return "listo";
  } catch (e) {
    const msg = String(e.message || e).slice(0, 400);
    if (msg === "apagado") return "apagado";
    const espera = ESPERAS_REINTENTO_MIN[Math.min(c.intentos - 1, ESPERAS_REINTENTO_MIN.length - 1)];
    c.proximo = Date.now() + espera * 60000;
    guardarCola();
    log(`${id}: falló (intento ${c.intentos}/${MAX_INTENTOS}): ${msg}`);
    if (c.intentos >= MAX_INTENTOS) {
      await marcarBrief(p.brief, { estado: "fallo", error: msg, code_version: p.version }).catch(() => {});
      log(`${id}: sin más reintentos. Modal compondrá la versión de respaldo.`);
    }
    return "error";
  }
}

async function vuelta() {
  let lista;
  try { lista = await pendientes(); } catch (e) { log(`No pude leer Supabase: ${e.message}`); return 0; }
  const vivos = lista.filter((p) => (cola[p.job.id]?.intentos ?? 0) < MAX_INTENTOS);
  if (vivos.length) log(`${vivos.length} video(s) con planos 3D pendientes.`);
  let n = 0;
  for (const p of vivos) {
    if (parar) break;
    if ((await procesar(p)) === "listo") n++;
  }
  return n;
}

log(`Worker iniciado (${UNA_VEZ ? "una vez" : "continuo"}${SIMULAR ? ", simulación" : ""}). Registro: ${logFile()}`);
if (UNA_VEZ || SIMULAR) {
  const n = await vuelta();
  log(`Terminé: ${n} video(s) con planos listos.`);
} else {
  while (!parar) {
    await vuelta();
    for (let i = 0; i < ESPERA_S && !parar; i++) await new Promise((r) => setTimeout(r, 1000));
  }
  log("Worker detenido.");
}
