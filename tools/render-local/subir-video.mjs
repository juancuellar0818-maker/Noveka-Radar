// Sube un MP4 renderizado en el PC al bucket privado video-renders como <job_id>.mp4 (el que lee
// el flujo "Publicar videos en Zernio"). No cambia estados: eso se hace aparte.
// Uso: node subir-video.mjs <job_id> <archivo.mp4>. Nunca imprime la llave.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const AQUI = path.dirname(fileURLToPath(import.meta.url));
for (const l of fs.readFileSync(path.join(AQUI, ".env"), "utf8").split(/\r?\n/)) {
  const m = l.match(/^([A-Z_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const [job, archivo] = process.argv.slice(2);
if (!/^[0-9a-f-]{36}$/.test(job ?? "") || !fs.existsSync(archivo ?? "")) { console.error("Uso: node subir-video.mjs <job_id> <archivo.mp4>"); process.exit(2); }
const url = `${process.env.SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/video-renders/${job}.mp4`;
const llave = process.env.SUPABASE_SERVICE_ROLE_KEY;
const r = await fetch(url, { method: "POST", body: fs.readFileSync(archivo), headers: { Authorization: `Bearer ${llave}`, apikey: llave, "Content-Type": "video/mp4", "x-upsert": "true" } });
console.log(JSON.stringify({ job, status: r.status, bytes: fs.statSync(archivo).size, respuesta: (await r.text()).slice(0, 200) }));
if (!r.ok) process.exit(1);
