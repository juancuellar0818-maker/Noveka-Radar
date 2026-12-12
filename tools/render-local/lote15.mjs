// Lote de 15 historias 2.5D: herramienta del lote (rama explorar/historias-2.5d).
//   node lote15.mjs textos        → briefs.json, guiones/<id>.json y voz.txt por video (sin gastar créditos)
//   node lote15.mjs voz <n|todos> → genera la voz con ElevenLabs (Liam) si falta; nunca repite una voz ya hecha
//   node lote15.mjs storyboards   → storyboards/historia25d/lote15/<id>.json con tiempos de la voz real
// Fuente: docs/explorar-historias-2.5d/lote-15/lote15.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { AQUI } from "./lib/motor.mjs";

const RAIZ = path.join(AQUI, "..", "..");
const DOC = path.join(RAIZ, "docs", "explorar-historias-2.5d", "lote-15");
const { LOTE, VIDEOS } = await import(pathToFileURL(path.join(DOC, "lote15.mjs")).href);
const VOCES = path.join(RAIZ, "render", "preview", "voces");
const LIAM = "TX3LPaxmHKxFdv7VOQHJ";
const cmd = process.argv[2] || "textos";
const nn = (v) => String(v.n).padStart(2, "0");
const dirVoz = (v) => path.join(VOCES, `lote-25d-${nn(v)}-${v.id}`);
export const textoVoz = (v) => v.beats.map((b) => b.f).join("\n\n");

const HASH_TEMP = { "Feria de Cali": "#FeriaDeCali", "Año Nuevo": "#AñoNuevo", "Regalos": "#RegalosDeNavidad", "Camisetas": "#AñoNuevo", "Vestidos": "#AñoNuevo", "Buñuelos": "#AñoNuevo", "Cena": "#AñoNuevo", "Paseo": "#PaseoDeOlla" };
function hashtags(v) {
  const nicho = "#" + v.nicho.split(/\s+/)[0].normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-zñÑ]/g, "");
  const t = Object.entries(HASH_TEMP).find(([k]) => (v.temporada ?? "").startsWith(k));
  return [nicho, "#Cali", "#EmprendedoresDeCali", "#WhatsAppBusiness", ...(t ? [t[1]] : [])];
}

function brief(v) {
  const [h, m] = v.hora.split(":").map(Number);
  const utc = new Date(Date.UTC(+v.fecha.slice(0, 4), +v.fecha.slice(5, 7) - 1, +v.fecha.slice(8, 10), h + 5, m)).toISOString().replace(".000", "");
  const franja = h < 15 ? "almuerzo" : h < 21 ? "cena" : "cierre";
  const giro = v.beats.find((b) => b.giro)?.f;
  return {
    posicion: v.n, nicho: v.nicho, angulo: v.angulo, pilar: 2, format_type: "UI Código Problema-Solución", estilo_animacion: "F2",
    objetivo: "clics al link de la bio", duration_seconds: 40, titulo: v.titulo,
    descripcion: `${v.beats[0].f} Historia de ejemplo con personajes ficticios: así se ve cuando el WhatsApp de un negocio trabaja solo. Link en la bio.`,
    hashtags: hashtags(v), cta: "Sí, así lo armaron. Link en la bio.", cta_keyword: null, red: v.red, scheduled_at: utc,
    notas_retencion: `0–3 s: ${v.beats[0].f} (nombre, lugar y hora en la primera frase, cámara entrando al local). Tensión: "${v.beats.find((b) => b.falla)?.f ?? v.beats[3].f}". Giro en el beat 7. Cuarta pared al final.`,
    por_que: {
      nicho: `Nicho nuevo: no aparece en ningún brief programado hasta el 25 de diciembre (revisado en video_briefs el 2026-12-12).`,
      angulo: v.angulo, formato: "Historia 2.5D (personajes 2D en set 3D con cámara que entra al local), formato aprobado el 2026-12-12.",
      hora: `${v.hora} (${franja}). TikTok rindió más de día en la lectura del 12 dic (n pequeño); Instagram da más comentarios. Sale en las dos redes a la misma hora.`,
      tono: "conmovedor", palanca: v.palanca, cta: "Cierre fijo del formato 2.5D: cuarta pared y link en la bio (sin palabra).",
      etapa_embudo: v.etapa === "conectar" ? "confiar" : v.etapa, estructura_sugerida: "historia-emprendedor", formato_video: "historia", estilo_real: "F12",
      cta_tipo: "llamada", palabra_busqueda: v.palabra_busqueda, temporada: v.temporada,
      ...(v.temporada?.includes("Año Nuevo") || v.temporada?.includes("31") || v.temporada?.includes("Feria") ? { fecha_limite: "2026-12-30" } : {}),
      historia: { protagonista: v.reparto[v.prota].nombre, escenario: v.negocio, dolor: v.beats.find((b) => b.falla)?.f ?? v.beats[3].f, giro: giro, solucion: "Asistente de WhatsApp de Noveka" },
      historia25d: { nicho: v.nicho, negocio: v.negocio, protagonista: v.reparto[v.prota], reparto: Object.values(v.reparto).map((r) => r.nombre), set: [...new Set(v.beats.flatMap((b) => [b.z, ...(b.extra ?? [])]))], objeto_clave: v.kit, giro: v.reparto[v.ayudante].nombre, receta: v.receta },
    },
  };
}

function guion(v) {
  return {
    script_json: {
      version: 2, format_type: "UI Código Problema-Solución", aspect_ratio: "9:16", fps: 30, tono: "conmovedor", estructura: "historia-emprendedor",
      scenes: v.beats.map((b, i) => ({ id: `b${i + 1}`, voiceover: b.f, on_screen_headline: "", zona: b.z, camara: b.c, hora: b.h, transicion: b.tr })),
      caption_and_hashtags: { post_copy: brief(v).descripcion, hashtags: hashtags(v) },
    },
    voice_text: textoVoz(v),
    beats: v.beats.map((b, i) => ({ id: `b${i + 1}`, frase: b.f, zona: b.z, camara: b.c, hora: b.h, transicion: b.tr })),
    revision: { tono: "conmovedor", estructura: "historia-emprendedor", palabras: textoVoz(v).split(/\s+/).length, caracteres: textoVoz(v).length },
  };
}

if (cmd === "textos") {
  fs.mkdirSync(path.join(DOC, "guiones"), { recursive: true });
  const briefs = VIDEOS.map(brief);
  fs.writeFileSync(path.join(DOC, "briefs.json"), JSON.stringify({ lote: { ...LOTE, supuestos: ["Personajes y negocios de ejemplo (ficticios).", "Sin cifras de resultados.", "Fechas y franjas sujetas a que Juan José apruebe la programación."] }, briefs }, null, 2));
  let total = 0;
  for (const v of VIDEOS) {
    const g = guion(v);
    fs.writeFileSync(path.join(DOC, "guiones", `${nn(v)}-${v.id}.json`), JSON.stringify(g, null, 2));
    fs.mkdirSync(dirVoz(v), { recursive: true });
    fs.writeFileSync(path.join(dirVoz(v), "voz.txt"), textoVoz(v));
    total += textoVoz(v).length;
    const r = spawnSync(process.execPath, [path.join(RAIZ, "skills", "explorar-historias-2.5d", "guion-historias25d", "scripts", "revisar-guion.mjs"), path.join(DOC, "guiones", `${nn(v)}-${v.id}.json`), "--tipo", "historia"], { encoding: "utf8" });
    console.log(nn(v), v.id, g.revision.palabras, "palabras", g.revision.caracteres, "car", r.status === 0 ? "OK" : "REVISAR", (r.stdout + r.stderr).trim().split("\n").slice(-2).join(" | "));
  }
  console.log("caracteres del lote:", total);
}

if (cmd === "voz") {
  const cual = process.argv[3] ?? "todos";
  const lista = VIDEOS.filter((v) => cual === "todos" || String(v.n) === cual);
  for (const v of lista) {
    const d = dirVoz(v);
    if (fs.existsSync(path.join(d, "voz.json"))) { console.log(nn(v), "ya tiene voz, no se repite"); continue; }
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, "voz.txt"), textoVoz(v));
    const r = spawnSync(process.execPath, [path.join(RAIZ, "render", "preview", "tools", "generar-voz.mjs"), LIAM, path.join(d, "voz.txt"), d], { cwd: path.join(RAIZ, "render", "preview"), encoding: "utf8" });
    console.log(nn(v), v.id, r.status === 0 ? r.stdout.trim() : "ERROR " + r.stderr.slice(-400));
    if (r.status !== 0) process.exit(1);
  }
}

if (cmd === "storyboards") {
  const { escribirStoryboards } = await import("./lote15-storyboards.mjs");
  const fs2 = escribirStoryboards({ VIDEOS, dirVoz, salida: path.join(AQUI, "storyboards", "historia25d", "lote15"), pub: path.join(AQUI, "public-historia25d"), musicaOrigen: path.join(AQUI, "public", "musica", "ambiente.wav") });
  fs2.forEach((f) => console.log(f));
}
