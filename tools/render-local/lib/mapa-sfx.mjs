// Mapa automático de efectos de sonido a partir del storyboard / plan (receta de calidad, dic 2026).
//   transición  → whoosh/barrido (variante distinta cada vez)     aparición de texto → pop o tick suave
//   cifras      → ticks que suben                                 revelación → riser + impacto
//   interfaz    → click o notificación                            cierre → remate
// Reglas: máx. 3 capas a la vez (lo aplica mezcla-v2), separación mínima entre efectos, tope de
// densidad por formato (sin fatiga), y nunca la misma variante dos veces seguidas.
// Devuelve [{ t, archivo, vol (dB), lejos, prioridad, tipo }]. Los archivos salen del manifest.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const AUDIO = path.resolve(AQUI, "../../../assets/audio");

function azar(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Familias → ids del manifest (propios). Si hay descargas con licencia en el manifest para la misma
// familia (campo "familia"), también entran a la rotación.
const FAMILIAS = {
  whoosh: ["propio/whoosh-01", "propio/whoosh-02", "propio/whoosh-03", "propio/whoosh-05", "propio/whoosh-06"],
  whip: ["propio/whoosh-04", "propio/whoosh-01"],
  zoom: ["propio/zoom-in"],
  brillo: ["propio/brillo"],
  corte: ["propio/corte-seco"],
  reverso: ["propio/reverso-1"],
  pop: ["propio/pop-1", "propio/pop-2", "propio/pop-3", "propio/pop-4"],
  tick: ["propio/tick-1", "propio/tick-2", "propio/tick-3"],
  contador: ["propio/contador-subida"],
  riser: ["propio/riser-1", "propio/riser-2", "propio/riser-4"],
  impacto: ["propio/impacto-1", "propio/impacto-2", "propio/impacto-3", "propio/sello"],
  notificacion: ["propio/notificacion-1", "propio/notificacion-2", "propio/notificacion-3", "propio/notificacion-4"],
  click: ["propio/click-1", "propio/click-2", "propio/ui-tap"],
  remate: ["propio/remate-1", "propio/remate-2", "propio/contador-final"],
};
// Volumen base en dB (relativo a la voz ya pulida) y si va "lejos" (reverb + menos agudos)
const NIVEL = { whoosh: -16, whip: -15, zoom: -16, brillo: -18, corte: -16, reverso: -18, pop: -20, tick: -21, contador: -19, riser: -18, impacto: -14, notificacion: -15, click: -20, remate: -13 };
const PRIORIDAD = { remate: 5, impacto: 4, riser: 3, notificacion: 3, contador: 3, whoosh: 2, whip: 2, zoom: 2, brillo: 2, corte: 2, reverso: 2, pop: 1, tick: 1, click: 1 };
// Densidad máxima (efectos por segundo) por formato: las historias respiran más.
export const DENSIDAD_MAX = { anuncio: 0.7, dato: 0.6, historia: 0.3 };

const TRANS = { "whip-pan": "whip", "whip-tilt": "whip", "zoom-a-traves": "zoom", cinta: "whoosh", "barrido-luz": "brillo", "corte-seco": "corte", "match-forma": "corte", empuje: "whoosh", "empuje-vertical": "whoosh", "mascara-circulo": "reverso", "corte-movimiento": "whoosh",
  puerta: "whoosh", humo: "reverso", match: "corte", continua: null };
const TEXTO = new Set(["frase-grande", "tarjetas", "ficha", "titulo", "lista"]);
const CIFRA = new Set(["numero-grande", "barras-perspectiva", "barras", "contador", "dato"]);
const INTERFAZ = new Set(["chat-respuesta", "dos-chats", "chat", "notificacion", "celular", "mockup"]);

function manifest() {
  const f = path.join(AUDIO, "manifest.json");
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : { sfx: [] };
}

/**
 * @param {object} o
 * @param {Array} o.planos  [{ini, fin, visual?, transicion?, rol?, sello?, que?}]
 * @param {"anuncio"|"dato"|"historia"} o.formato
 * @param {number} o.duracion
 * @param {number} [o.semilla]
 */
export function mapaSfx({ planos, formato, duracion, semilla = 1 }) {
  const r = azar(semilla * 7919 + 13);
  const m = manifest();
  const porId = new Map(m.sfx.map((s) => [s.id, s]));
  const extra = (fam) => m.sfx.filter((s) => s.familia === fam && s.licencia !== "propia" && s.uso_comercial_redes && fs.existsSync(path.join(AUDIO, s.archivo))).map((s) => s.id);
  const ultimo = {};
  const elegir = (fam) => {
    const ops = [...(FAMILIAS[fam] ?? []), ...extra(fam)].filter((id) => porId.has(id));
    const sin = ops.filter((id) => id !== ultimo[fam]);
    const id = (sin.length ? sin : ops)[Math.floor(r() * (sin.length ? sin : ops).length)];
    ultimo[fam] = id;
    return id;
  };
  const ev = [];
  const poner = (t, fam, tipo) => { if (t < 0 || t > duracion - 0.05) return; const id = elegir(fam); if (!id) return; ev.push({ t: +t.toFixed(3), id, archivo: path.join(AUDIO, porId.get(id).archivo), vol: NIVEL[fam], lejos: formato === "historia" || fam === "brillo" || fam === "reverso", prioridad: PRIORIDAD[fam], tipo }); };

  planos.forEach((p, i) => {
    const fam = i > 0 ? TRANS[p.transicion] : null;
    // el whoosh arranca un poco antes del corte para que el pico caiga en el corte
    if (fam) poner(p.ini - (fam === "corte" ? 0.02 : 0.12), fam, "transicion");
    if (TEXTO.has(p.visual)) poner(p.ini + 0.18, formato === "dato" ? "tick" : "pop", "texto");
    if (CIFRA.has(p.visual)) poner(p.ini + 0.25, "contador", "cifra");
    if (INTERFAZ.has(p.visual) || /celular|whatsapp|mensaje|notificaci/i.test(p.que ?? "")) poner(p.ini + 0.35, "notificacion", "interfaz");
    if (p.rol === "revelacion") { poner(p.ini - 1.0, "riser", "revelacion"); poner(p.ini + 0.02, "impacto", "revelacion"); }
    if (p.sello) poner(p.ini + (p.sello_t ?? 0.2), "impacto", "revelacion");
  });
  const cierre = planos.at(-1);
  if (cierre) poner(Math.min(duracion - 1.2, cierre.ini + 0.3), "remate", "cierre");
  if (formato === "dato" || formato === "anuncio") poner(0.05, formato === "dato" ? "tick" : "whip", "gancho");

  // Separación mínima y tope de densidad: se descartan primero los de menor prioridad
  ev.sort((a, b) => a.t - b.t);
  const sep = formato === "historia" ? 0.8 : 0.35;
  let ok = [];
  for (const e of [...ev].sort((a, b) => b.prioridad - a.prioridad)) if (!ok.some((o) => Math.abs(o.t - e.t) < sep && o.prioridad >= e.prioridad)) ok.push(e);
  const max = Math.floor((DENSIDAD_MAX[formato] ?? 0.6) * duracion);
  ok = ok.sort((a, b) => b.prioridad - a.prioridad).slice(0, max).sort((a, b) => a.t - b.t);
  return ok;
}
