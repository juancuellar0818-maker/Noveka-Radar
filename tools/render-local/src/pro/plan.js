// Guion de planos del Anuncio Pro 3D: de la voz (tiempos por palabra del TTS) y la config del
// video a una lista de frases (texto en pantalla) y planos (sujeto, cámara, layout, transición).
// JS puro: lo usan la escena, el render y los chequeos.
import { INTERFAZ_POR_ESTILO, OBJETOS } from "./catalogo.js";
import { LAYOUT } from "./encuadre.js";
import { rng } from "./variacion.js";

export const FPS = 30;
/** Escala tipográfica fija (px): S secundario, M frase, L palabra clave y CTA. */
export const TAM = { S: 48, M: 72, L: 112 };
const ANCHO_LETRA = 0.64 * TAM.M; // ancho medio de la sans pesada
export const MAX_LINEA = 18; // caracteres por línea
const MIN_FRASE = 1.2, MAX_FRASE = 2.0;
/** Transiciones que muestran el plano anterior encima (necesitan su propio lienzo). */
export const TRANS_CON_ANTERIOR = new Set(["mascara-circular", "mascara-diagonal", "persiana", "deslizar"]);
export const TRANS_CUADROS = 8;

const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
const finDeFrase = (w) => /[.,:;?!…]$/.test(w);

/** Parte las palabras en líneas de máximo 18 caracteres (la palabra clave cuenta 1,5 por ser más grande). */
export function lineas(palabras, max = MAX_LINEA) {
  const out = [];
  let cur = [], n = 0;
  palabras.forEach((p, i) => {
    const largo = Math.ceil(p.w.length * (p.clave ? 1.5 : 1));
    if (cur.length && n + 1 + largo > max) { out.push(cur); cur = []; n = 0; }
    cur.push(i); n += (cur.length > 1 ? 1 : 0) + largo;
  });
  if (cur.length) out.push(cur);
  return out;
}

export function crearPlan({ voz, config, eleccion }) {
  const claves = new Set((config.keywords ?? []).map(norm));
  const cta = (config.brand?.ctaWord ?? "PALABRA").toUpperCase();
  const escenas = config.escenas ?? [];
  const words = voz.words.map((w) => ({ ...w, clave: claves.has(norm(w.w)) }));
  const total = Math.max(voz.durationSec + 0.35, (words.at(-1)?.end ?? 0) + 0.35);
  const r = rng(eleccion.semilla + 99);

  // 1. Frases de 1,2–2 s (nunca cruzan una escena). Desde "Comenta", todo es el bloque del CTA.
  const iCta = words.findIndex((w) => norm(w.w) === "comenta");
  const frases = [];
  let cur = [];
  const cerrar = () => { if (cur.length) frases.push({ palabras: cur, escena: cur[0].scene }); cur = []; };
  const FUNCION = new Set(["la", "el", "los", "las", "de", "del", "en", "con", "y", "a", "al", "que", "un", "una", "para", "por", "tu", "te", "se", "no", "si", "ni", "es", "lo", "le", "mi", "su"]);
  const MAX_CHARS = 30;
  words.forEach((w, i) => {
    if (iCta >= 0 && i >= iCta) return;
    if (cur.length && w.scene !== cur[0].scene) cerrar();
    const dur = cur.length ? w.end - cur[0].start : 0;
    const chars = cur.reduce((s, x) => s + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (dur > MAX_FRASE || chars > MAX_CHARS)) {
      // No dejar la frase colgando en "la", "de", "y"…: esa palabra pasa a la siguiente.
      const llevar = [];
      while (cur.length > 2 && FUNCION.has(norm(cur.at(-1).w))) llevar.unshift(cur.pop());
      cerrar();
      cur.push(...llevar);
    }
    cur.push(w);
    const d2 = w.end - cur[0].start;
    if ((finDeFrase(w.w) && d2 >= MIN_FRASE) || (/[.?!:]$/.test(w.w) && d2 >= 0.9)) cerrar();
  });
  cerrar();
  // Une frases muy cortas con la vecina de la misma escena (si el texto cabe).
  for (let i = frases.length - 1; i > 0; i--) {
    const f = frases[i], a = frases[i - 1];
    const dur = f.palabras.at(-1).end - f.palabras[0].start;
    const chars = [...a.palabras, ...f.palabras].reduce((s, x) => s + x.w.length + 1, 0);
    if (dur < 1.0 && a.escena === f.escena && chars <= MAX_CHARS + 8) { a.palabras.push(...f.palabras); frases.splice(i, 1); }
  }
  if (iCta >= 0) frases.push({ palabras: words.slice(iCta), escena: words[iCta].scene, cta: true });
  frases.forEach((f, i) => {
    f.ini = i === 0 ? 0 : f.palabras[0].start - 0.08;
    f.entrada = eleccion.entradas[i % eleccion.entradas.length];
  });
  frases.forEach((f, i) => (f.fin = i < frases.length - 1 ? frases[i + 1].ini : total));

  // 2. Planos: uno por frase (corte cada 1,2–2 s). Cada plano tiene UN sujeto.
  const objetos = eleccion.objetos;
  let iObj = 0, interfazUsada = false, iCam = 0, ultimoSujeto = null;
  const planos = frases.map((f, i) => {
    const esc = escenas[f.escena] ?? {};
    const estilo = f.cta ? "cierre" : esc.estilo ?? (i === 0 ? "hook" : "problema");
    let sujeto, interfaz = false, chat = null;
    const primeroDeEscena = i === 0 || frases[i - 1].escena !== f.escena;
    if (!interfazUsada && esc.chat && primeroDeEscena) {
      sujeto = "smartphone"; interfaz = true; chat = esc.chat; interfazUsada = true;
    } else if (!interfazUsada && !escenas.some((e) => e.chat) && estilo === "problema" && primeroDeEscena && i > 0) {
      sujeto = INTERFAZ_POR_ESTILO.problema; interfaz = true; interfazUsada = true;
    } else {
      sujeto = objetos[iObj % objetos.length];
      if (sujeto === ultimoSujeto && objetos.length > 1) sujeto = objetos[++iObj % objetos.length];
      iObj++;
    }
    ultimoSujeto = sujeto;
    let mov = eleccion.camaras[iCam++ % eleccion.camaras.length];
    if (interfaz && ["macro", "arco-bajo", "grua-sube"].includes(mov)) mov = "dolly-in"; // la pantalla se lee mejor de frente
    const layout = f.cta ? "cta" : eleccion.layouts[f.escena % eleccion.layouts.length];
    return {
      i, ini: f.ini, fin: f.fin, escena: f.escena, estilo, sujeto, interfaz, chat, mov, layout,
      plano: !!OBJETOS[sujeto]?.plano,
      a0: eleccion.lado * (0.25 + r() * 0.35),
      giroCompleto: i === 0 ? 0.0 : estilo === "giro" && primeroDeEscena ? f.ini + 0.15 : null,
      transicion: i === 0 ? null : eleccion.transiciones[(i - 1) % eleccion.transiciones.length],
      secundarios: objetos.filter((o) => o !== sujeto).slice(0, 3),
      semilla: Math.floor(r() * 1e6),
    };
  });
  // Líneas de máximo 18 caracteres (menos si la caja de texto del layout es angosta).
  frases.forEach((f, i) => {
    const caja = LAYOUT[planos[i].layout].texto;
    f.layout = planos[i].layout;
    f.lineas = f.cta ? null : lineas(f.palabras, Math.min(MAX_LINEA, Math.floor((caja.x1 - caja.x0) / ANCHO_LETRA)));
  });
  // Color script: frío/desaturado en la lucha, se calienta desde el giro.
  const iGiro = planos.findIndex((p) => p.estilo === "giro");
  const tGiro = iGiro >= 0 ? planos[iGiro].ini : null;
  return { fps: FPS, total, cuadros: Math.ceil(total * FPS), frases, planos, tGiro, eleccion, cta, ctaSub: config.brand?.ctaSub ?? "y te decimos cómo" };
}

/** Plano y frase activos en el segundo t. */
export const planoEn = (plan, t) => plan.planos.find((p) => t >= p.ini && t < p.fin) ?? plan.planos.at(-1);
export const fraseEn = (plan, t) => plan.frases.find((p) => t >= p.ini && t < p.fin) ?? plan.frases.at(-1);
